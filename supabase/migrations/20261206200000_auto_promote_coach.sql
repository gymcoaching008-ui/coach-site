-- Coach accounts are granted by email, but only once that email is CONFIRMED
-- (email link clicked, or Google sign-in, which arrives already verified).
create table if not exists private.coach_invites (email text primary key check (email = lower(email)));
insert into private.coach_invites values ('gymcoaching008@gmail.com') on conflict do nothing;

create or replace function private.promote_invited_coach()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from private.coach_invites i where i.email = lower(new.email)) then
    update public.profiles set role = 'admin' where id = new.id and role <> 'admin';
  end if;
  return new;
end;
$$;
revoke all on function private.promote_invited_coach() from public, anon, authenticated;

drop trigger if exists zz_promote_invited_coach on auth.users;
create trigger zz_promote_invited_coach
  after insert or update of email_confirmed_at, email on auth.users
  for each row execute function private.promote_invited_coach();
