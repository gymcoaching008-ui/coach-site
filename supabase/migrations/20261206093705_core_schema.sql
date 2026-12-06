-- Coach site: core schema (phase 3). See the Coach Site Blueprint.
-- Applied to the Supabase project as migration 20261206093705.
-- Later migrations in this folder adjust guard_profile_update and the plans read policy.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- Plans (public price list)
create table public.plans (
  id text primary key,
  name_en text not null,
  name_el text not null,
  months int not null check (months > 0),
  price_cents int not null check (price_cents >= 0),
  features_en text[] not null default '{}',
  features_el text[] not null default '{}',
  sort int not null default 0,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Profiles: one per auth user
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'client' check (role in ('client', 'admin')),
  status text not null default 'registered' check (status in ('registered', 'pending', 'active', 'expired')),
  plan_id text references public.plans (id),
  starts_on date,
  ends_on date,
  locale text not null default 'en' check (locale in ('en', 'el')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Quiz answers: written once by the client
create table public.quiz_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  answers jsonb not null,
  consent_health boolean not null check (consent_health),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- Coach's private notes on a lead: admin only
create table public.lead_notes (
  submission_id uuid primary key references public.quiz_submissions (id) on delete cascade,
  lead_status text not null default 'new' check (lead_status in ('new', 'contacted', 'client', 'declined')),
  notes text not null default '',
  updated_at timestamptz not null default now()
);

-- Payments recorded by the coach
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  plan_id text not null references public.plans (id),
  amount_cents int not null check (amount_cents >= 0),
  paid_on date not null default current_date,
  method text not null default '',
  note text not null default '',
  recorded_by uuid references public.profiles (id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index payments_user_id_idx on public.payments (user_id);
create index payments_plan_id_idx on public.payments (plan_id);
create index payments_recorded_by_idx on public.payments (recorded_by);

-- One program per client
create table public.programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  training jsonb not null default '{}',
  nutrition jsonb not null default '{}',
  supplements jsonb not null default '{}',
  pdf_path text,
  published boolean not null default false,
  updated_at timestamptz not null default now()
);

-- Weekly check-ins
create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  checked_on date not null default current_date,
  weight_kg numeric(5, 1) check (weight_kg is null or weight_kg between 20 and 400),
  measurements jsonb not null default '{}',
  notes text not null default '',
  photo_paths text[] not null default '{}',
  coach_reply text,
  replied_at timestamptz,
  created_at timestamptz not null default now()
);
create index check_ins_user_id_idx on public.check_ins (user_id, checked_on desc);
create index profiles_plan_id_idx on public.profiles (plan_id);

-- Helpers (private schema, not exposed through the API)
create or replace function private.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

create or replace function private.is_active_client()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid())
      and status = 'active'
      and (ends_on is null or ends_on >= current_date)
  );
$$;

revoke all on function private.is_admin() from public;
revoke all on function private.is_active_client() from public;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_active_client() to authenticated;

-- updated_at stamps
create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at = now(); return new; end; $$;

create trigger plans_touch before update on public.plans for each row execute function private.touch_updated_at();
create trigger profiles_touch before update on public.profiles for each row execute function private.touch_updated_at();
create trigger lead_notes_touch before update on public.lead_notes for each row execute function private.touch_updated_at();
create trigger programs_touch before update on public.programs for each row execute function private.touch_updated_at();

-- New auth user -> profile, with name, locale and chosen plan from sign-up
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_locale text := coalesce(new.raw_user_meta_data ->> 'locale', 'en');
  v_plan text := new.raw_user_meta_data ->> 'plan';
begin
  if v_locale not in ('en', 'el') then v_locale := 'en'; end if;
  if v_plan is not null and not exists (select 1 from public.plans where id = v_plan) then v_plan := null; end if;
  insert into public.profiles (id, full_name, locale, plan_id)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120), v_locale, v_plan);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Clients may change only their name and language
-- (replaced in 20261206093800 to allow updates from our own triggers)
create or replace function private.guard_profile_update()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if private.is_admin() or (select auth.uid()) is null then
    return new;
  end if;
  if new.role is distinct from old.role
     or new.status is distinct from old.status
     or new.plan_id is distinct from old.plan_id
     or new.starts_on is distinct from old.starts_on
     or new.ends_on is distinct from old.ends_on
     or new.id is distinct from old.id then
    raise exception 'Only the coach can change role, status, plan or dates' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard before update on public.profiles
  for each row execute function private.guard_profile_update();

-- Quiz submitted -> profile becomes pending, and a lead note is opened
create or replace function private.on_quiz_submitted()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  update public.profiles set status = 'pending'
   where id = new.user_id and status = 'registered';
  insert into public.lead_notes (submission_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger quiz_submitted after insert on public.quiz_submissions
  for each row execute function private.on_quiz_submitted();

-- Payment recorded -> client becomes active on that plan
create or replace function private.on_payment_recorded()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_months int;
  v_start date;
  v_current_end date;
begin
  select months into v_months from public.plans where id = new.plan_id;
  select ends_on into v_current_end from public.profiles where id = new.user_id;
  -- renewal before expiry continues from the current end date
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
  return new;
end;
$$;

create trigger payment_recorded after insert on public.payments
  for each row execute function private.on_payment_recorded();

-- Row level security
alter table public.plans enable row level security;
alter table public.profiles enable row level security;
alter table public.quiz_submissions enable row level security;
alter table public.lead_notes enable row level security;
alter table public.payments enable row level security;
alter table public.programs enable row level security;
alter table public.check_ins enable row level security;

-- plans (read policy replaced in 20261206094015)
create policy plans_read on public.plans for select to anon, authenticated
  using (is_public or (select private.is_admin()));
create policy plans_admin_insert on public.plans for insert to authenticated with check ((select private.is_admin()));
create policy plans_admin_update on public.plans for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy plans_admin_delete on public.plans for delete to authenticated using ((select private.is_admin()));

-- profiles: own row or coach; clients update own row (guard trigger limits columns)
create policy profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy profiles_update on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()))
  with check (id = (select auth.uid()) or (select private.is_admin()));

-- quiz_submissions: client inserts own once and reads own; coach reads all
create policy quiz_read on public.quiz_submissions for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy quiz_insert_own on public.quiz_submissions for insert to authenticated
  with check (user_id = (select auth.uid()));

-- lead_notes: coach only
create policy lead_notes_admin_all on public.lead_notes for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- payments: client reads own; coach manages
create policy payments_read on public.payments for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy payments_admin_insert on public.payments for insert to authenticated with check ((select private.is_admin()));
create policy payments_admin_update on public.payments for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy payments_admin_delete on public.payments for delete to authenticated using ((select private.is_admin()));

-- programs: client reads own when published; coach manages
create policy programs_read on public.programs for select to authenticated
  using ((user_id = (select auth.uid()) and published) or (select private.is_admin()));
create policy programs_admin_insert on public.programs for insert to authenticated with check ((select private.is_admin()));
create policy programs_admin_update on public.programs for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy programs_admin_delete on public.programs for delete to authenticated using ((select private.is_admin()));

-- check_ins: active client inserts and reads own; coach reads and replies
create policy check_ins_read on public.check_ins for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy check_ins_insert_own on public.check_ins for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_active_client()) and coach_reply is null and replied_at is null);
create policy check_ins_admin_update on public.check_ins for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy check_ins_admin_delete on public.check_ins for delete to authenticated using ((select private.is_admin()));

-- Explicit API grants (automatic grants are off for this project)
grant select on public.plans to anon, authenticated;
grant insert, update, delete on public.plans to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert on public.quiz_submissions to authenticated;
grant select, insert, update, delete on public.lead_notes to authenticated;
grant select, insert, update, delete on public.payments to authenticated;
grant select, insert, update, delete on public.programs to authenticated;
grant select, insert, update, delete on public.check_ins to authenticated;

-- Placeholder plans (the coach edits them in phase 4)
insert into public.plans (id, name_en, name_el, months, price_cents, features_en, features_el, sort) values
  ('month', 'One month', 'Ένας μήνας', 1, 12000,
    array['Check-in every two weeks', 'Replies within 48 hours'],
    array['Έλεγχος κάθε δύο εβδομάδες', 'Απαντήσεις σε 48 ώρες'], 1),
  ('quarter', 'Three months', 'Τρεις μήνες', 3, 33000,
    array['Check-in every week', 'One video call a month', 'Replies within 24 hours'],
    array['Έλεγχος κάθε εβδομάδα', 'Μία βιντεοκλήση τον μήνα', 'Απαντήσεις σε 24 ώρες'], 2),
  ('half', 'Six months', 'Έξι μήνες', 6, 60000,
    array['Check-in every week', 'Video call every two weeks', 'Replies within 24 hours'],
    array['Έλεγχος κάθε εβδομάδα', 'Βιντεοκλήση κάθε δύο εβδομάδες', 'Απαντήσεις σε 24 ώρες'], 3);
