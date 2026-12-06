-- Supabase API roles need explicit table privileges (RLS policies decide which rows).
grant usage on schema public to anon, authenticated;

-- Public read (RLS still limits to published rows)
grant select on public.subjects, public.lessons, public.news, public.quizzes, public.quiz_questions to anon, authenticated;
grant select on public.quiz_options to authenticated;

-- Profiles: read own row; write ONLY safe columns (role/points can never be set by clients)
grant select on public.profiles to authenticated;
grant insert (id, display_name, bio, level, avatar_url) on public.profiles to authenticated;
grant update (id, display_name, bio, level, avatar_url) on public.profiles to authenticated; -- id is needed by upsert; RLS (id = auth.uid()) stops changing it to another user

-- Quiz owners and admins (RLS enforces ownership / admin)
grant insert, update, delete on public.quizzes, public.quiz_questions, public.quiz_options to authenticated;
grant insert, update, delete on public.subjects, public.lessons, public.news to authenticated;
