create or replace function private.guard_profile_update()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  -- pg_trigger_depth() > 1: the update comes from one of our own triggers
  -- (quiz submitted, payment recorded), never directly from a client request.
  if pg_trigger_depth() > 1 or private.is_admin() or (select auth.uid()) is null then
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
