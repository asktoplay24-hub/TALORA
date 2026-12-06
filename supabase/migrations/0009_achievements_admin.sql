create table if not exists public.achievements(
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name_th text not null, description_th text not null, icon text not null default '🏆',
  metric text not null check (metric in ('quizzes_finished','perfect_runs','points','quizzes_created')),
  threshold int not null check (threshold > 0), sort int not null default 0);
alter table public.achievements enable row level security;
drop policy if exists a_sel on public.achievements; drop policy if exists a_adm on public.achievements;
create policy a_sel on public.achievements for select using (true);
create policy a_adm on public.achievements for all using (public.is_admin()) with check (public.is_admin());
grant select on public.achievements to anon, authenticated;
grant insert, update, delete on public.achievements to authenticated;
-- definitions only (editable later by admin); a user's progress is always computed server-side from real data
insert into public.achievements(slug, name_th, description_th, icon, metric, threshold, sort) values
 ('first-quiz','เริ่มต้นการแข่งขัน','เล่นชุดคำถามให้จบ 1 ชุด','🎯','quizzes_finished',1,1),
 ('quiz-5','นักตอบคำถาม','เล่นชุดคำถามให้จบ 5 ชุดที่ต่างกัน','📚','quizzes_finished',5,2),
 ('perfect','เต็มร้อย','ตอบถูกทุกข้อในหนึ่งรอบ','💯','perfect_runs',1,3),
 ('points-1000','นักสะสมคะแนน','สะสมคะแนนครบ 1,000','⭐','points',1000,4),
 ('points-5000','ตำนานคะแนน','สะสมคะแนนครบ 5,000','🏆','points',5000,5),
 ('creator','ผู้สร้างชุดคำถาม','เผยแพร่ชุดคำถามของตัวเอง 1 ชุด','✍️','quizzes_created',1,6)
on conflict (slug) do nothing;

create or replace function public.my_achievements() returns table(id uuid, slug text, name_th text, description_th text, icon text, threshold int, progress int, earned boolean)
language sql stable security definer set search_path = public as $$
  with st as (select
    coalesce((select count(distinct a.quiz_id) from quiz_attempts a where a.user_id = auth.uid() and a.finished_at is not null), 0)::int as quizzes_finished,
    coalesce((select count(*) from quiz_attempts a where a.user_id = auth.uid() and a.finished_at is not null and a.total > 0 and a.correct_count = a.total), 0)::int as perfect_runs,
    coalesce((select pr.points from profiles pr where pr.id = auth.uid()), 0)::int as points,
    coalesce((select count(*) from quizzes z where z.owner_id = auth.uid() and z.status = 'published'), 0)::int as quizzes_created)
  select x.id, x.slug, x.name_th, x.description_th, x.icon, x.threshold, m.v, m.v >= x.threshold
  from achievements x cross join st
  cross join lateral (select case x.metric when 'quizzes_finished' then st.quizzes_finished when 'perfect_runs' then st.perfect_runs when 'points' then st.points else st.quizzes_created end as v) m
  order by x.sort
$$;
grant execute on function public.my_achievements() to anon, authenticated;

create or replace function public.admin_set_role(p_user uuid, p_role text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'ไม่มีสิทธิ์'; end if;
  if p_role not in ('member','admin') then raise exception 'role ไม่ถูกต้อง'; end if;
  if p_user = auth.uid() and p_role <> 'admin' then raise exception 'ไม่สามารถถอดสิทธิ์ผู้ดูแลของตัวเองได้'; end if;
  update profiles set role = p_role where id = p_user;
end $$;
revoke all on function public.admin_set_role(uuid, text) from public;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
