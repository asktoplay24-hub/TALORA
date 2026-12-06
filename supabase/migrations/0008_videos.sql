create table if not exists public.videos(
  id uuid primary key default gen_random_uuid(),
  title text not null, description text,
  url text not null check (url like 'https://%'),
  subject_id uuid references public.subjects,
  published boolean not null default false,
  created_at timestamptz not null default now());
create index if not exists videos_pub on public.videos(published, created_at desc);
alter table public.videos enable row level security;
drop policy if exists v_sel on public.videos; drop policy if exists v_adm on public.videos;
create policy v_sel on public.videos for select using (published or public.is_admin());
create policy v_adm on public.videos for all using (public.is_admin()) with check (public.is_admin());
grant select on public.videos to anon, authenticated;
grant insert, update, delete on public.videos to authenticated;
