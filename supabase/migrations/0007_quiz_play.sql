-- Quiz attempts + secure play/save functions. Run after 0001-0006.
create table if not exists public.quiz_attempts(
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  score int not null default 0, correct_count int not null default 0, total int not null default 0,
  started_at timestamptz not null default now(), finished_at timestamptz);
create table if not exists public.quiz_attempt_answers(
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.quiz_attempts on delete cascade,
  question_id uuid references public.quiz_questions on delete set null,
  option_id uuid references public.quiz_options on delete set null,
  is_correct boolean not null, points int not null default 0,
  unique (attempt_id, question_id));
create index if not exists quiz_attempts_user on public.quiz_attempts(user_id, started_at desc);
alter table public.quiz_attempts enable row level security;
alter table public.quiz_attempt_answers enable row level security;
drop policy if exists qa_sel on public.quiz_attempts; drop policy if exists qaa_sel on public.quiz_attempt_answers;
create policy qa_sel on public.quiz_attempts for select using (user_id = auth.uid() or public.is_admin());
create policy qaa_sel on public.quiz_attempt_answers for select using (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and (a.user_id = auth.uid() or public.is_admin())));
grant select on public.quiz_attempts, public.quiz_attempt_answers to authenticated;  -- no client writes: scores only change via functions below

-- let the scoring function (and only it) award points
create or replace function public.guard_profile() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and not public.is_admin() and coalesce(current_setting('talora.allow_points', true), '') <> '1' then
    new.role := old.role; new.points := old.points;
  end if; return new;
end $$;

-- questions + options WITHOUT is_correct / explanation
create or replace function public.quiz_play(p_quiz uuid) returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', q.id, 'prompt', q.prompt, 'points', q.points, 'seconds', q.seconds,
    'options', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'label', o.label) order by o.id), '[]'::jsonb) from quiz_options o where o.question_id = q.id)) order by q.position), '[]'::jsonb)
  from quiz_questions q join quizzes z on z.id = q.quiz_id where q.quiz_id = p_quiz and z.status = 'published'
$$;

create or replace function public.solo_start(p_quiz uuid) returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_total int;
begin
  if auth.uid() is null then raise exception 'ต้องเข้าสู่ระบบ'; end if;
  if not exists (select 1 from quizzes where id = p_quiz and status = 'published') then raise exception 'ไม่พบชุดคำถาม'; end if;
  select count(*) into v_total from quiz_questions where quiz_id = p_quiz;
  insert into quiz_attempts(quiz_id, user_id, total) values (p_quiz, auth.uid(), v_total) returning id into v_id;
  return v_id;
end $$;

create or replace function public.solo_answer(p_question uuid, p_option uuid, p_attempt uuid default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_quiz uuid; v_pts int; v_expl text; v_correct uuid; v_ok boolean; v_got int; a quiz_attempts%rowtype;
begin
  select z.id, q.points, q.explanation into v_quiz, v_pts, v_expl from quiz_questions q join quizzes z on z.id = q.quiz_id where q.id = p_question and z.status = 'published';
  if v_quiz is null then raise exception 'ไม่พบคำถาม'; end if;
  if p_option is not null and not exists (select 1 from quiz_options where id = p_option and question_id = p_question) then raise exception 'ตัวเลือกไม่ถูกต้อง'; end if;
  select id into v_correct from quiz_options where question_id = p_question and is_correct limit 1;
  v_ok := p_option is not null and p_option = v_correct;
  v_got := case when v_ok then v_pts else 0 end;
  if p_attempt is not null then
    select * into a from quiz_attempts where id = p_attempt and user_id = auth.uid() and finished_at is null for update;
    if a.id is null or a.quiz_id <> v_quiz then raise exception 'รอบการเล่นไม่ถูกต้องหรือจบแล้ว'; end if;
    insert into quiz_attempt_answers(attempt_id, question_id, option_id, is_correct, points) values (p_attempt, p_question, p_option, v_ok, v_got); -- unique(attempt,question) blocks double answers
    update quiz_attempts set score = score + v_got, correct_count = correct_count + (case when v_ok then 1 else 0 end) where id = p_attempt;
  end if;
  return jsonb_build_object('is_correct', v_ok, 'correct_option', v_correct, 'explanation', v_expl, 'points', v_got);
end $$;

create or replace function public.solo_finish(p_attempt uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare a quiz_attempts%rowtype; v_first boolean;
begin
  update quiz_attempts set finished_at = now() where id = p_attempt and user_id = auth.uid() and finished_at is null returning * into a;
  if a.id is null then raise exception 'รอบการเล่นไม่ถูกต้องหรือจบแล้ว'; end if;
  select not exists (select 1 from quiz_attempts where user_id = a.user_id and quiz_id = a.quiz_id and finished_at is not null and id <> a.id) into v_first;
  if v_first and a.score > 0 then  -- points only for the first completed run of each quiz
    perform set_config('talora.allow_points', '1', true);
    update profiles set points = points + a.score where id = a.user_id;
  end if;
  return jsonb_build_object('score', a.score, 'correct_count', a.correct_count, 'total', a.total);
end $$;

-- atomic create/update of a quiz with all questions (runs with the caller's RLS)
create or replace function public.save_quiz(p_id uuid, p_data jsonb) returns uuid language plpgsql security invoker set search_path = public as $$
declare qid uuid; q jsonb; o jsonb; qq uuid; pos int := 0; v_pub boolean := (p_data->>'status') = 'published';
begin
  if p_id is null then
    insert into quizzes(owner_id, title, description, subject_id, status)
    values (auth.uid(), p_data->>'title', nullif(p_data->>'description', ''), nullif(p_data->>'subject_id', '')::uuid, p_data->>'status') returning id into qid;
  else
    update quizzes set title = p_data->>'title', description = nullif(p_data->>'description', ''), subject_id = nullif(p_data->>'subject_id', '')::uuid, status = p_data->>'status' where id = p_id returning id into qid;
    if qid is null then raise exception 'ไม่พบชุดคำถามหรือไม่มีสิทธิ์แก้ไข'; end if;
    delete from quiz_questions where quiz_id = qid;
  end if;
  if v_pub and jsonb_array_length(p_data->'questions') = 0 then raise exception 'ต้องมีอย่างน้อย 1 คำถามก่อนเผยแพร่'; end if;
  for q in select * from jsonb_array_elements(p_data->'questions') loop
    pos := pos + 1;
    insert into quiz_questions(quiz_id, position, prompt, points, seconds, explanation)
    values (qid, pos, q->>'prompt', coalesce((q->>'points')::int, 100), coalesce((q->>'seconds')::int, 20), nullif(q->>'explanation', '')) returning id into qq;
    for o in select * from jsonb_array_elements(q->'options') loop
      insert into quiz_options(question_id, label, is_correct) values (qq, o->>'label', coalesce((o->>'is_correct')::boolean, false));
    end loop;
    if v_pub and ((select count(*) from quiz_options where question_id = qq) < 2 or (select count(*) from quiz_options where question_id = qq and is_correct) <> 1) then
      raise exception 'ข้อที่ % ต้องมีตัวเลือกอย่างน้อย 2 ข้อ และมีคำตอบที่ถูกต้อง 1 ข้อ', pos;
    end if;
  end loop;
  return qid;
end $$;

revoke all on function public.quiz_play(uuid), public.solo_answer(uuid, uuid, uuid), public.solo_start(uuid), public.solo_finish(uuid), public.save_quiz(uuid, jsonb) from public;
grant execute on function public.quiz_play(uuid), public.solo_answer(uuid, uuid, uuid) to anon, authenticated;
grant execute on function public.solo_start(uuid), public.solo_finish(uuid), public.save_quiz(uuid, jsonb) to authenticated;
