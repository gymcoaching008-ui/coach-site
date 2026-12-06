-- Phase 4: what the coach dashboard needs.

-- 1. Athlete email on the profile (copied from the sign-up account).
alter table public.profiles add column email text not null default '';

create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_locale text := coalesce(new.raw_user_meta_data ->> 'locale', 'en');
  v_plan text := new.raw_user_meta_data ->> 'plan';
begin
  if v_locale not in ('en', 'el') then v_locale := 'en'; end if;
  if v_plan is not null and not exists (select 1 from public.plans where id = v_plan) then v_plan := null; end if;
  insert into public.profiles (id, full_name, locale, plan_id, email)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120), v_locale, v_plan, coalesce(new.email, ''));
  return new;
end;
$$;

-- Keep it in step if the address changes in Supabase Auth.
create or replace function private.sync_user_email()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = coalesce(new.email, '') where id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row execute function private.sync_user_email();

-- Clients can't edit their email on the profile.
create or replace function private.guard_profile_update()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if pg_trigger_depth() > 1 or private.is_admin() or (select auth.uid()) is null then
    return new;
  end if;
  if new.role is distinct from old.role
     or new.status is distinct from old.status
     or new.plan_id is distinct from old.plan_id
     or new.starts_on is distinct from old.starts_on
     or new.ends_on is distinct from old.ends_on
     or new.email is distinct from old.email
     or new.id is distinct from old.id then
    raise exception 'Only the coach can change role, status, plan, dates or email' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- 2. Coach-only data per athlete: checklists and private notes.
create table public.athlete_admin (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  checklist jsonb not null default '{}',
  notes text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.athlete_admin enable row level security;
create policy athlete_admin_coach_all on public.athlete_admin for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
grant select, insert, update, delete on public.athlete_admin to authenticated;
create trigger athlete_admin_touch before update on public.athlete_admin
  for each row execute function private.touch_updated_at();

-- Every new profile gets an (empty) admin record.
create or replace function private.create_athlete_admin()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.athlete_admin (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;
create trigger profile_created_admin_row after insert on public.profiles
  for each row execute function private.create_athlete_admin();

-- 3. A recorded payment ticks "payment received" (and "plan agreed"); a later one ticks "renewed".
create or replace function private.on_payment_recorded()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_months int;
  v_start date;
  v_current_end date;
  v_renewal boolean;
begin
  select months into v_months from public.plans where id = new.plan_id;
  select ends_on into v_current_end from public.profiles where id = new.user_id;
  v_renewal := v_current_end is not null;
  v_start := case when v_current_end is not null and v_current_end >= new.paid_on
                  then v_current_end + 1 else new.paid_on end;
  update public.profiles
     set status = 'active',
         plan_id = new.plan_id,
         starts_on = coalesce(case when v_current_end is not null and v_current_end >= new.paid_on then starts_on end, v_start),
         ends_on = (v_start + make_interval(months => v_months))::date - 1
   where id = new.user_id;
  update public.lead_notes ln set lead_status = 'client'
    from public.quiz_submissions q
   where q.id = ln.submission_id and q.user_id = new.user_id;
  insert into public.athlete_admin (user_id) values (new.user_id) on conflict do nothing;
  update public.athlete_admin
     set checklist = checklist
       || case when v_renewal then '{"renewed": true}'::jsonb
               else '{"plan_agreed": true, "payment_received": true}'::jsonb end
   where user_id = new.user_id;
  return new;
end;
$$;

-- 4. Publishing a program ticks "program published".
create or replace function private.on_program_saved()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if new.published then
    update public.athlete_admin set checklist = checklist || '{"program_published": true}'::jsonb
     where user_id = new.user_id;
  end if;
  return new;
end;
$$;
create trigger program_saved after insert or update of published on public.programs
  for each row execute function private.on_program_saved();

create index check_ins_unreplied_idx on public.check_ins (created_at) where coach_reply is null;
