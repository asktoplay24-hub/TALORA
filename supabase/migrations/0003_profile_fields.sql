-- Requires 0001 and 0002 to have been run first.
alter table public.profiles
  add column if not exists bio text check (char_length(bio) <= 300),
  add column if not exists level text check (level in ('primary','lower_secondary','upper_secondary','university','general'));

-- Backfill profile rows for accounts created before the trigger existed.
insert into public.profiles(id, display_name)
select u.id, coalesce(u.raw_user_meta_data->>'display_name', 'สมาชิก')
from auth.users u where not exists (select 1 from public.profiles p where p.id = u.id);

-- Let a user create ONLY their own member row (role cannot be chosen by the client).
drop policy if exists p_ins on public.profiles;
create policy p_ins on public.profiles for insert with check (id = auth.uid() and role = 'member' and points = 0);

-- Avatar storage: public read, each user writes only inside their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 15728640, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists av_ins on storage.objects; drop policy if exists av_upd on storage.objects; drop policy if exists av_del on storage.objects;
create policy av_ins on storage.objects for insert to authenticated with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy av_upd on storage.objects for update to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy av_del on storage.objects for delete to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists av_sel on storage.objects;
create policy av_sel on storage.objects for select to authenticated using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
