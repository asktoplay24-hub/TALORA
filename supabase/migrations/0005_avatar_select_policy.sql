-- Storage upsert needs SELECT as well as INSERT/UPDATE.
drop policy if exists av_sel on storage.objects;
create policy av_sel on storage.objects for select to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
