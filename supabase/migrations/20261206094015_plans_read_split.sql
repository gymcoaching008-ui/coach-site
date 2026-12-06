drop policy plans_read on public.plans;
create policy plans_read_public on public.plans for select to anon, authenticated using (is_public);
create policy plans_read_admin on public.plans for select to authenticated using ((select private.is_admin()));
