-- Phase 6: site content edited from the dashboard (FAQ, results, featured plan),
-- renewal reminders, and Google sign-up names.

-- FAQ and results gallery ----------------------------------------------------
create table public.site_faq (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0,
  q_en text not null default '' check (char_length(q_en) <= 300),
  a_en text not null default '' check (char_length(a_en) <= 3000),
  q_el text not null default '' check (char_length(q_el) <= 300),
  a_el text not null default '' check (char_length(a_el) <= 3000),
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.site_results (
  id uuid primary key default gen_random_uuid(),
  sort int not null default 0,
  name text not null default '' check (char_length(name) <= 80),
  detail_en text not null default '' check (char_length(detail_en) <= 200),
  detail_el text not null default '' check (char_length(detail_el) <= 200),
  quote_en text not null default '' check (char_length(quote_en) <= 1000),
  quote_el text not null default '' check (char_length(quote_el) <= 1000),
  before_path text check (before_path is null or before_path ~ '^results/[A-Za-z0-9._-]+$'),
  after_path text check (after_path is null or after_path ~ '^results/[A-Za-z0-9._-]+$'),
  consent boolean not null default false,
  published boolean not null default false,
  updated_at timestamptz not null default now(),
  -- Shown publicly only once the coach confirms the athlete's written consent.
  constraint results_publish_needs_consent check (not published or consent)
);

alter table public.site_faq enable row level security;
alter table public.site_results enable row level security;
grant select on public.site_faq, public.site_results to anon, authenticated;
grant insert, update, delete on public.site_faq, public.site_results to authenticated;

create policy faq_read_public on public.site_faq for select to anon, authenticated using (published);
create policy faq_read_admin on public.site_faq for select to authenticated using ((select private.is_admin()));
create policy faq_admin_insert on public.site_faq for insert to authenticated with check ((select private.is_admin()));
create policy faq_admin_update on public.site_faq for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy faq_admin_delete on public.site_faq for delete to authenticated using ((select private.is_admin()));

create policy results_read_public on public.site_results for select to anon, authenticated using (published);
create policy results_read_admin on public.site_results for select to authenticated using ((select private.is_admin()));
create policy results_admin_insert on public.site_results for insert to authenticated with check ((select private.is_admin()));
create policy results_admin_update on public.site_results for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy results_admin_delete on public.site_results for delete to authenticated using ((select private.is_admin()));

insert into public.site_faq (sort, q_en, a_en, q_el, a_el) values
(1, 'Do I need a gym?', 'No. The program is written for the equipment you have, including at home.', 'Χρειάζομαι γυμναστήριο;', 'Όχι. Το πρόγραμμα γράφεται για τον εξοπλισμό που έχεις, ακόμα και για το σπίτι.'),
(2, 'How do I pay?', 'After our call we send you the payment details. Once payment is confirmed, your account is activated.', 'Πώς πληρώνω;', 'Μετά τη συζήτησή μας σου στέλνουμε τα στοιχεία πληρωμής. Μόλις επιβεβαιωθεί, ο λογαριασμός σου ενεργοποιείται.'),
(3, 'What if I have an injury?', 'Mention it in the questionnaire and the program is adjusted. Medical issues also need a doctor''s opinion.', 'Κι αν έχω τραυματισμό;', 'Το γράφεις στο ερωτηματολόγιο και το πρόγραμμα προσαρμόζεται. Για ιατρικά θέματα χρειάζεται και η γνώμη γιατρού.'),
(4, 'Can I change plan?', 'Yes, at the end of each period, or earlier if we agree.', 'Μπορώ να αλλάξω πακέτο;', 'Ναι, στο τέλος κάθε περιόδου ή νωρίτερα αν το συζητήσουμε.');

-- Plans: one can be marked "most chosen" -------------------------------------
alter table public.plans add column if not exists featured boolean not null default false;
update public.plans set featured = (id = 'quarter');

-- Public bucket for results photos; only the coach writes ----------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy site_media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and (select private.is_admin()));
create policy site_media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and (select private.is_admin()));
create policy site_media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and (select private.is_admin()));

-- Google sign-up: Google sends "name" or "full_name" ---------------------------
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_locale text := coalesce(new.raw_user_meta_data ->> 'locale', 'en');
  v_plan text := new.raw_user_meta_data ->> 'plan';
begin
  if v_locale not in ('en', 'el') then v_locale := 'en'; end if;
  if v_plan is not null and not exists (select 1 from public.plans where id = v_plan) then v_plan := null; end if;
  insert into public.profiles (id, full_name, locale, plan_id, email)
  values (new.id,
          left(coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), new.raw_user_meta_data ->> 'name', ''), 120),
          v_locale, v_plan, coalesce(new.email, ''));
  return new;
end;
$$;

-- Renewal reminders --------------------------------------------------------------
-- The daily job (Vercel cron) holds a secret; only its SHA-256 is stored here.
create table private.app_secrets (name text primary key, secret_hash text not null);
insert into private.app_secrets values ('cron', 'feb4cfbbafec97e2e13231998a8af47c0fcbcbd142646673d6e5a376682eafc1');

create table private.reminder_log (
  user_id uuid not null references public.profiles (id) on delete cascade,
  ends_on date not null,
  days_before int not null,
  sent_at timestamptz not null default now(),
  primary key (user_id, ends_on, days_before)
);

create or replace function private.cron_ok(p_secret text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from private.app_secrets
    where name = 'cron' and secret_hash = encode(extensions.digest(coalesce(p_secret, ''), 'sha256'), 'hex')
  );
$$;

-- Active athletes whose plan ends in exactly 7 or 1 days (Athens time) and who
-- haven't had that reminder for this period yet.
create or replace function public.renewal_reminders_due(p_secret text)
returns table (user_id uuid, email text, full_name text, locale text, plan_en text, plan_el text, ends_on date, days_before int)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.cron_ok(p_secret) then raise exception 'not allowed' using errcode = '42501'; end if;
  return query
    select p.id, p.email, p.full_name, p.locale, pl.name_en, pl.name_el, p.ends_on, d.n
    from public.profiles p
    left join public.plans pl on pl.id = p.plan_id
    cross join (values (7), (1)) as d(n)
    where p.role = 'client' and p.status = 'active' and p.ends_on is not null
      and p.ends_on - (now() at time zone 'Europe/Athens')::date = d.n
      and not exists (select 1 from private.reminder_log r where r.user_id = p.id and r.ends_on = p.ends_on and r.days_before = d.n);
end;
$$;

-- Records a sent reminder; the 7-day one also ticks "Renewal reminder sent".
create or replace function public.renewal_reminder_sent(p_secret text, p_user uuid, p_ends_on date, p_days int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.cron_ok(p_secret) then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into private.reminder_log (user_id, ends_on, days_before) values (p_user, p_ends_on, p_days) on conflict do nothing;
  if p_days = 7 then
    update public.athlete_admin set checklist = checklist || jsonb_build_object('reminder_sent', true) where user_id = p_user;
  end if;
end;
$$;

revoke all on function private.cron_ok(text) from public, anon, authenticated;
revoke all on function public.renewal_reminders_due(text) from public;
revoke all on function public.renewal_reminder_sent(text, uuid, date, int) from public;
grant execute on function public.renewal_reminders_due(text) to anon, authenticated;
grant execute on function public.renewal_reminder_sent(text, uuid, date, int) to anon, authenticated;

-- Plan names for labels (accounts, dashboard), including hidden plans ---------
create or replace function public.plan_names()
returns table (id text, name_en text, name_el text)
language sql stable security definer set search_path = '' as $$
  select id, name_en, name_el from public.plans order by sort;
$$;
revoke all on function public.plan_names() from public;
grant execute on function public.plan_names() to anon, authenticated;

-- (applied separately as site_media_admin_select) Storage only deletes files the caller can select.
create policy site_media_admin_select on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and (select private.is_admin()));
