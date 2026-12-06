-- Deleting a coach account keeps the payments, just without "recorded by".
alter table public.payments drop constraint payments_recorded_by_fkey;
alter table public.payments add constraint payments_recorded_by_fkey
  foreign key (recorded_by) references public.profiles (id) on delete set null;
