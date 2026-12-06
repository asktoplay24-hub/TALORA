"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { LEVELS, DIFFS } from "@/lib/options";
import { videoEmbed } from "@/lib/video";

const UUID = /^[0-9a-f-]{36}$/i;
const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
const fail = (path: string, msg: string): never => redirect(`${path}?error=${encodeURIComponent(msg)}`);

async function requireAdmin() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/auth/login");
  const { data: p } = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (p?.role !== "admin") redirect("/");
  return sb;
}
const refresh = () => { revalidatePath("/"); revalidatePath("/lessons"); revalidatePath("/news"); };

export async function saveLesson(fd: FormData): Promise<void> {
  const sb = await requireAdmin();
  const id = str(fd, "id", 36), title = str(fd, "title", 200), cover = str(fd, "cover_url", 500);
  const subject = str(fd, "subject_id", 36), level = str(fd, "level", 30), diff = str(fd, "difficulty", 10);
  if (!title) fail("/admin/lessons", "ต้องกรอกชื่อบทเรียน");
  if (cover && !/^https:\/\//.test(cover)) fail("/admin/lessons", "ลิงก์รูปปกต้องขึ้นต้นด้วย https://");
  const row = {
    title, body: str(fd, "body", 50000) || null, cover_url: cover || null, published: fd.get("published") === "on",
    subject_id: UUID.test(subject) ? subject : null,
    level: LEVELS.some(([k]) => k === level) ? level : null,
    difficulty: DIFFS.some(([k]) => k === diff) ? diff : null,
  };
  const { error } = UUID.test(id) ? await sb.from("lessons").update(row).eq("id", id) : await sb.from("lessons").insert(row);
  if (error) fail("/admin/lessons", error.message);
  refresh(); redirect("/admin/lessons?saved=1");
}
export async function deleteLesson(fd: FormData): Promise<void> {
  const sb = await requireAdmin(); const id = str(fd, "id", 36);
  if (!UUID.test(id)) fail("/admin/lessons", "รหัสไม่ถูกต้อง");
  const { error } = await sb.from("lessons").delete().eq("id", id);
  if (error) fail("/admin/lessons", error.message);
  refresh(); redirect("/admin/lessons?saved=1");
}
export async function saveNews(fd: FormData): Promise<void> {
  const sb = await requireAdmin();
  const id = str(fd, "id", 36), title = str(fd, "title", 200);
  if (!title) fail("/admin/news", "ต้องกรอกหัวข้อข่าว");
  const row = { title, body: str(fd, "body", 50000) || null, source: str(fd, "source", 300) || null, published: fd.get("published") === "on" };
  const { error } = UUID.test(id) ? await sb.from("news").update(row).eq("id", id) : await sb.from("news").insert(row);
  if (error) fail("/admin/news", error.message);
  refresh(); redirect("/admin/news?saved=1");
}
export async function deleteNews(fd: FormData): Promise<void> {
  const sb = await requireAdmin(); const id = str(fd, "id", 36);
  if (!UUID.test(id)) fail("/admin/news", "รหัสไม่ถูกต้อง");
  const { error } = await sb.from("news").delete().eq("id", id);
  if (error) fail("/admin/news", error.message);
  refresh(); redirect("/admin/news?saved=1");
}

export async function saveVideo(fd: FormData): Promise<void> {
  const sb = await requireAdmin();
  const id = str(fd, "id", 36), title = str(fd, "title", 200), url = str(fd, "url", 500), subject = str(fd, "subject_id", 36);
  if (!title) fail("/admin/videos", "ต้องกรอกชื่อวิดีโอ");
  if (!videoEmbed(url)) fail("/admin/videos", "ลิงก์ต้องเป็น YouTube หรือไฟล์ .mp4/.webm แบบ https://");
  const row = { title, url, description: str(fd, "description", 2000) || null, subject_id: UUID.test(subject) ? subject : null, published: fd.get("published") === "on" };
  const { error } = UUID.test(id) ? await sb.from("videos").update(row).eq("id", id) : await sb.from("videos").insert(row);
  if (error) fail("/admin/videos", error.message);
  revalidatePath("/videos"); redirect("/admin/videos?saved=1");
}
export async function deleteVideo(fd: FormData): Promise<void> {
  const sb = await requireAdmin(); const id = str(fd, "id", 36);
  if (!UUID.test(id)) fail("/admin/videos", "รหัสไม่ถูกต้อง");
  const { error } = await sb.from("videos").delete().eq("id", id);
  if (error) fail("/admin/videos", error.message);
  revalidatePath("/videos"); redirect("/admin/videos?saved=1");
}

export async function setRole(fd: FormData): Promise<void> {
  const sb = await requireAdmin(); const id = str(fd, "id", 36), role = str(fd, "role", 10);
  if (!UUID.test(id) || !["member", "admin"].includes(role)) fail("/admin/members", "ข้อมูลไม่ถูกต้อง");
  const { error } = await sb.rpc("admin_set_role", { p_user: id, p_role: role });
  if (error) fail("/admin/members", error.message);
  revalidatePath("/admin/members"); redirect("/admin/members?saved=1");
}
export async function deleteAnyQuiz(fd: FormData): Promise<void> {
  const sb = await requireAdmin(); const id = str(fd, "id", 36);
  if (!UUID.test(id)) fail("/admin/quizzes", "รหัสไม่ถูกต้อง");
  const { error } = await sb.from("quizzes").delete().eq("id", id);
  if (error) fail("/admin/quizzes", error.message);
  revalidatePath("/quiz"); redirect("/admin/quizzes?saved=1");
}
