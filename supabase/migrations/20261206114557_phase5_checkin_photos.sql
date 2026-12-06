-- Phase 5: private check-in photos, and a way for athletes to ask for deletion.

-- 1. Private bucket: 5 MB per photo, images only. Never public.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('check-in-photos', 'check-in-photos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Each athlete has a folder named after their user id.
-- Active athletes upload into their own folder; they can view and delete only their own photos.
create policy checkin_photos_athlete_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'check-in-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (select private.is_active_client())
  );
create policy checkin_photos_athlete_select on storage.objects for select to authenticated
  using (bucket_id = 'check-in-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy checkin_photos_athlete_delete on storage.objects for delete to authenticated
  using (bucket_id = 'check-in-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- The coach can view and delete any check-in photo.
create policy checkin_photos_coach_select on storage.objects for select to authenticated
  using (bucket_id = 'check-in-photos' and (select private.is_admin()));
create policy checkin_photos_coach_delete on storage.objects for delete to authenticated
  using (bucket_id = 'check-in-photos' and (select private.is_admin()));

-- 2. A check-in may only point at the athlete's own photos, at most three.
drop policy check_ins_insert_own on public.check_ins;
create policy check_ins_insert_own on public.check_ins for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and (select private.is_active_client())
    and coach_reply is null and replied_at is null
    and coalesce(array_length(photo_paths, 1), 0) <= 3
    and not exists (
      select 1 from unnest(photo_paths) as p(path)
      where p.path not like (select auth.uid())::text || '/%'
    )
  );

-- 3. Athletes can ask for their data to be deleted; the coach sees the request.
alter table public.profiles add column deletion_requested_at timestamptz;
