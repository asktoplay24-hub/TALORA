import { notFound } from "next/navigation";
import SiteNav from "@/components/layout/SiteNav";
import SoloPlayer from "@/components/quiz/SoloPlayer";
import { createClient } from "@/lib/supabase/server";
export default async function QuizPlay({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const sb = await createClient();
  const { data: quiz } = await sb.from("quizzes").select("id,title").eq("id", id).eq("status", "published").maybeSingle();
  if (!quiz) notFound();
  const { data: questions } = await sb.rpc("quiz_play", { p_quiz: id });
  const { data: { user } } = await sb.auth.getUser();
  const qs = (questions ?? []) as { id: string; prompt: string; points: number; seconds: number; options: { id: string; label: string }[] }[];
  return (<><SiteNav /><main className="p-4 sm:p-6">{qs.length ? <SoloPlayer quizId={id} title={quiz.title} questions={qs} loggedIn={!!user} /> : <div className="card mx-auto max-w-2xl p-8 text-center">ชุดคำถามนี้ยังไม่มีคำถาม</div>}</main></>);
}
