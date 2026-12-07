-- Live Battle. All reads/writes go through security-definer functions; tables have NO client policies
-- (except admin read for monitoring), so correct answers and scores cannot be read or forged from the browser.
create table if not exists public.battle_rooms(
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  host_id uuid not null references public.profiles on delete cascade,
  quiz_id uuid not null references public.quizzes on delete cascade,
  status text not null default 'lobby' check (status in ('lobby','playing','finished')),
  max_players int not null default 20 check (max_players between 2 and 100),
  current_index int not null default 0,
  question_started_at timestamptz,
  revealed boolean not null default false,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '2 hours');
create table if not exists public.battle_players(
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.battle_rooms on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  score int not null default 0, joined_at timestamptz not null default now(),
  unique (room_id, user_id));
create table if not exists public.battle_answers(
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.battle_rooms on delete cascade,
  player_id uuid not null references public.battle_players on delete cascade,
  question_id uuid references public.quiz_questions on delete set null,
  option_id uuid references public.quiz_options on delete set null,
  is_correct boolean not null, points int not null default 0, answered_at timestamptz not null default now(),
  unique (player_id, question_id));
create index if not exists battle_players_room on public.battle_players(room_id);
create index if not exists battle_answers_room on public.battle_answers(room_id, question_id);
alter table public.battle_rooms enable row level security;
alter table public.battle_players enable row level security;
alter table public.battle_answers enable row level security;
drop policy if exists br_admin on public.battle_rooms; drop policy if exists bp_admin on public.battle_players;
create policy br_admin on public.battle_rooms for select using (public.is_admin());
create policy bp_admin on public.battle_players for select using (public.is_admin());
grant select on public.battle_rooms, public.battle_players to authenticated;

create or replace function public.battle_create(p_quiz uuid, p_max int default 20) returns text language plpgsql security definer set search_path = public as $$
declare v_code text; v_i int; v_alpha text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if auth.uid() is null then raise exception 'ต้องเข้าสู่ระบบ'; end if;
  if not exists (select 1 from quizzes z where z.id = p_quiz and z.status = 'published') or not exists (select 1 from quiz_questions q where q.quiz_id = p_quiz) then raise exception 'ชุดคำถามไม่พร้อมใช้งาน'; end if;
  if (select count(*) from battle_rooms b where b.host_id = auth.uid() and b.status <> 'finished' and b.expires_at > now()) >= 3 then raise exception 'เปิดห้องค้างได้ไม่เกิน 3 ห้อง'; end if;
  loop
    v_code := '';
    for v_i in 1..6 loop v_code := v_code || substr(v_alpha, 1 + floor(random() * length(v_alpha))::int, 1); end loop;
    exit when not exists (select 1 from battle_rooms b where b.code = v_code);
  end loop;
  insert into battle_rooms(code, host_id, quiz_id, max_players) values (v_code, auth.uid(), p_quiz, least(greatest(coalesce(p_max, 20), 2), 100));
  return v_code;
end $$;

create or replace function public.battle_join(p_code text) returns text language plpgsql security definer set search_path = public as $$
declare r battle_rooms%rowtype;
begin
  if auth.uid() is null then raise exception 'ต้องเข้าสู่ระบบ'; end if;
  select * into r from battle_rooms b where b.code = upper(trim(p_code));
  if not found then raise exception 'ไม่พบห้อง'; end if;
  if r.host_id = auth.uid() then return r.code; end if;
  if exists (select 1 from battle_players p where p.room_id = r.id and p.user_id = auth.uid()) then return r.code; end if;
  if r.status <> 'lobby' or r.expires_at < now() then raise exception 'ห้องนี้ปิดรับผู้เล่นแล้ว'; end if;
  if (select count(*) from battle_players p where p.room_id = r.id) >= r.max_players then raise exception 'ห้องเต็มแล้ว'; end if;
  insert into battle_players(room_id, user_id) values (r.id, auth.uid());
  return r.code;
end $$;

create or replace function public.battle_start(p_code text) returns void language plpgsql security definer set search_path = public as $$
declare r battle_rooms%rowtype;
begin
  select * into r from battle_rooms b where b.code = upper(trim(p_code)) for update;
  if not found or r.host_id <> auth.uid() then raise exception 'เฉพาะเจ้าของห้องเท่านั้น'; end if;
  if r.status <> 'lobby' or r.expires_at < now() then raise exception 'เริ่มเกมไม่ได้ในสถานะนี้'; end if;
  if not exists (select 1 from battle_players p where p.room_id = r.id) then raise exception 'ยังไม่มีผู้เล่นในห้อง'; end if;
  update battle_rooms set status = 'playing', current_index = 0, question_started_at = now(), revealed = false where id = r.id;
end $$;

create or replace function public.battle_answer(p_code text, p_question uuid, p_option uuid) returns void language plpgsql security definer set search_path = public as $$
declare r battle_rooms%rowtype; q quiz_questions%rowtype; v_player uuid; v_ok boolean; v_rem numeric; v_pts int;
begin
  select * into r from battle_rooms b where b.code = upper(trim(p_code));
  if not found or r.status <> 'playing' or r.expires_at < now() then raise exception 'เกมไม่ได้กำลังเล่นอยู่'; end if;
  select * into q from quiz_questions x where x.quiz_id = r.quiz_id order by x.position offset r.current_index limit 1;
  if q.id is null or q.id <> p_question then raise exception 'คำถามเปลี่ยนแล้ว'; end if;
  if r.revealed or now() > r.question_started_at + q.seconds * interval '1 second' + interval '1 second' then raise exception 'หมดเวลาตอบข้อนี้แล้ว'; end if;
  select p.id into v_player from battle_players p where p.room_id = r.id and p.user_id = auth.uid();
  if v_player is null then raise exception 'คุณไม่ได้อยู่ในห้องนี้'; end if;
  if not exists (select 1 from quiz_options o where o.id = p_option and o.question_id = q.id) then raise exception 'ตัวเลือกไม่ถูกต้อง'; end if;
  v_ok := exists (select 1 from quiz_options o where o.id = p_option and o.question_id = q.id and o.is_correct);
  v_rem := greatest(0, extract(epoch from (r.question_started_at + q.seconds * interval '1 second' - now())));
  v_pts := case when v_ok then round(q.points * (0.5 + 0.5 * least(1, v_rem / q.seconds)))::int else 0 end;
  begin
    insert into battle_answers(room_id, player_id, question_id, option_id, is_correct, points) values (r.id, v_player, q.id, p_option, v_ok, v_pts);
  exception when unique_violation then raise exception 'คุณตอบข้อนี้แล้ว';
  end;
  update battle_players set score = score + v_pts where id = v_player;
end $$;

create or replace function public.battle_advance(p_code text) returns text language plpgsql security definer set search_path = public as $$
declare r battle_rooms%rowtype; q quiz_questions%rowtype; v_rev boolean;
begin
  select * into r from battle_rooms b where b.code = upper(trim(p_code)) for update;
  if not found or r.host_id <> auth.uid() then raise exception 'เฉพาะเจ้าของห้องเท่านั้น'; end if;
  if r.status <> 'playing' then raise exception 'เกมไม่ได้กำลังเล่นอยู่'; end if;
  select * into q from quiz_questions x where x.quiz_id = r.quiz_id order by x.position offset r.current_index limit 1;
  v_rev := r.revealed or now() >= r.question_started_at + q.seconds * interval '1 second';
  if not v_rev then update battle_rooms set revealed = true where id = r.id; return 'revealed'; end if;
  if r.current_index + 1 >= (select count(*) from quiz_questions x where x.quiz_id = r.quiz_id) then
    update battle_rooms set status = 'finished', revealed = true where id = r.id; return 'finished';
  end if;
  update battle_rooms set current_index = current_index + 1, question_started_at = now(), revealed = false where id = r.id;
  return 'next';
end $$;

create or replace function public.battle_state(p_code text) returns jsonb language plpgsql security definer set search_path = public as $$
declare r battle_rooms%rowtype; q quiz_questions%rowtype; v_host boolean; v_player boolean; v_play boolean; v_rev boolean := false; v_show boolean; v_title text; v_my jsonb; v_players jsonb;
begin
  select * into r from battle_rooms b where b.code = upper(trim(p_code));
  if not found then raise exception 'ไม่พบห้อง'; end if;
  if r.status <> 'finished' and r.expires_at < now() then update battle_rooms set status = 'finished', revealed = true where id = r.id; r.status := 'finished'; end if;
  v_host := r.host_id = auth.uid();
  v_player := exists (select 1 from battle_players p where p.room_id = r.id and p.user_id = auth.uid());
  if not v_host and not v_player then raise exception 'ไม่มีสิทธิ์เข้าห้องนี้ (ต้องเข้าร่วมก่อน)'; end if;
  v_play := r.status = 'playing';
  if v_play then
    select * into q from quiz_questions x where x.quiz_id = r.quiz_id order by x.position offset r.current_index limit 1;
    v_rev := r.revealed or now() >= r.question_started_at + q.seconds * interval '1 second';
  end if;
  v_show := r.status = 'finished' or (v_play and v_rev);
  select z.title into v_title from quizzes z where z.id = r.quiz_id;
  if v_play and v_player then
    select jsonb_build_object('option_id', a.option_id, 'is_correct', case when v_rev then a.is_correct end, 'points', case when v_rev then a.points end) into v_my
    from battle_answers a join battle_players p on p.id = a.player_id where p.room_id = r.id and p.user_id = auth.uid() and a.question_id = q.id;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('name', pr.display_name, 'score', case when v_show then bp.score end,
      'answered', v_play and exists (select 1 from battle_answers a where a.player_id = bp.id and a.question_id = q.id), 'me', bp.user_id = auth.uid())
      order by (case when v_show then bp.score end) desc nulls last, bp.joined_at), '[]'::jsonb) into v_players
  from battle_players bp join profiles pr on pr.id = bp.user_id where bp.room_id = r.id;
  return jsonb_build_object('status', r.status, 'code', r.code, 'is_host', v_host, 'quiz_title', v_title,
    'total', (select count(*) from quiz_questions x where x.quiz_id = r.quiz_id), 'index', r.current_index, 'max_players', r.max_players,
    'server_now', now(), 'started_at', r.question_started_at, 'reveal', v_play and v_rev,
    'question', case when v_play then jsonb_build_object('id', q.id, 'prompt', q.prompt, 'seconds', q.seconds, 'points', q.points,
        'options', (select jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label) order by o.id) from quiz_options o where o.question_id = q.id)) end,
    'correct_option', case when v_play and v_rev then (select o.id from quiz_options o where o.question_id = q.id and o.is_correct limit 1) end,
    'answered_count', case when v_play then (select count(*) from battle_answers a where a.room_id = r.id and a.question_id = q.id) else 0 end,
    'my_answer', v_my, 'players', v_players);
end $$;

revoke all on function public.battle_create(uuid, int), public.battle_join(text), public.battle_start(text), public.battle_answer(text, uuid, uuid), public.battle_advance(text), public.battle_state(text) from public;
grant execute on function public.battle_create(uuid, int), public.battle_join(text), public.battle_start(text), public.battle_answer(text, uuid, uuid), public.battle_advance(text), public.battle_state(text) to authenticated;
