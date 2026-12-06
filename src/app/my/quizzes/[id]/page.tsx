import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
import QuizEditor from "@/components/quiz/QuizEditor";
import { createClient } from "@/lib/supabase/server";
import type { QuizInput } from "@/app/my/actions";
import type { Subject } from "@/lib/options";
type Raw = { id: string; title: string; description: string | null; subject_id: string | null; status: "draft" | "published"; quiz_questions: { position: number; prompt: string; points: number; seconds: number; explanation: string | null; quiz_options: { label: string; is_correct: boolean }[] }[] };
export default async function EditQuiz({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/auth/login");
  const subjects = ((await sb.from("subjects").select("id,slug,name_th").order("name_th")).data ?? []) as Subject[];
  let initial: QuizInput = { title: "", description: "", subject_id: "", status: "draft", questions: [] };
  if (id !== "new") {
    const { data } = await sb.from("quizzes").select("id,title,description,subject_id,status,quiz_questions(position,prompt,points,seconds,explanation,quiz_options(label,is_correct))").eq("id", id).eq("owner_id", user.id).maybeSingle();
    if (!data) notFound(); const r = data as unknown as Raw;
    initial = { id: r.id, title: r.title, description: r.description ?? "", subject_id: r.subject_id ?? "", status: r.status,
      questions: [...r.quiz_questions].sort((a, b) => a.position - b.position).map((q) => ({ prompt: q.prompt, points: q.points, seconds: q.seconds, explanation: q.explanation ?? "", options: q.quiz_options })) };
  }
  return (<><SiteNav /><main className="mx-auto max-w-3xl space-y-4 p-6"><Link href="/my/quizzes" className="text-sm text-brand-600">← กลับ</Link><h1 className="text-2xl font-bold">{id === "new" ? "สร้างชุดคำถาม" : "แก้ไขชุดคำถาม"}</h1><QuizEditor initial={initial} subjects={subjects} /></main></>);
}
