"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
const UUID = /^[0-9a-f-]{36}$/i;
export type QuizInput = { id?: string; title: string; description: string; subject_id: string; status: "draft" | "published"; questions: { prompt: string; points: number; seconds: number; explanation: string; options: { label: string; is_correct: boolean }[] }[] };
const clamp = (n: unknown, lo: number, hi: number, d: number) => { const v = Math.round(Number(n)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };

export async function saveQuiz(input: QuizInput): Promise<{ ok: boolean; error?: string }> {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { ok: false, error: "กรุณาเข้าสู่ระบบ" };
  const title = String(input?.title ?? "").trim();
  if (!title || title.length > 200) return { ok: false, error: "ชื่อชุดคำถามต้องยาว 1–200 ตัวอักษร" };
  if (!Array.isArray(input.questions) || input.questions.length > 50) return { ok: false, error: "คำถามได้ไม่เกิน 50 ข้อ" };
  const questions = [];
  for (const [n, q] of input.questions.entries()) {
    const prompt = String(q.prompt ?? "").trim();
    const options = (Array.isArray(q.options) ? q.options : []).slice(0, 6).map((o) => ({ label: String(o.label ?? "").trim().slice(0, 200), is_correct: !!o.is_correct }));
    if (!prompt || prompt.length > 500) return { ok: false, error: `ข้อที่ ${n + 1}: ต้องกรอกคำถาม (ไม่เกิน 500 ตัวอักษร)` };
    if (options.some((o) => !o.label)) return { ok: false, error: `ข้อที่ ${n + 1}: มีตัวเลือกที่ว่างอยู่` };
    questions.push({ prompt, options, points: clamp(q.points, 1, 1000, 100), seconds: clamp(q.seconds, 5, 120, 20), explanation: String(q.explanation ?? "").trim().slice(0, 1000) });
  }
  const data = { title, description: String(input.description ?? "").trim().slice(0, 1000), subject_id: UUID.test(input.subject_id) ? input.subject_id : "", status: input.status === "published" ? "published" : "draft", questions };
  const { error } = await sb.rpc("save_quiz", { p_id: input.id && UUID.test(input.id) ? input.id : null, p_data: data });
  if (error) return { ok: false, error: error.message };
  revalidatePath("/quiz"); revalidatePath("/my/quizzes");
  return { ok: true };
}
export async function deleteQuiz(fd: FormData): Promise<void> {
  const id = String(fd.get("id") ?? "");
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/auth/login");
  if (!UUID.test(id)) redirect("/my/quizzes");
  await sb.from("quizzes").delete().eq("id", id); // RLS: only owner/admin
  revalidatePath("/quiz"); redirect("/my/quizzes?saved=1");
}
