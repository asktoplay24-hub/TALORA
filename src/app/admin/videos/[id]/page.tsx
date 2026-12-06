import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveVideo } from "@/app/admin/actions";
import type { Subject } from "@/lib/options";
const inp = "w-full rounded-lg border p-2";
type V = { title: string; description: string | null; url: string; subject_id: string | null; published: boolean };
export default async function VideoForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const sb = await createClient();
  const subjects = ((await sb.from("subjects").select("id,slug,name_th").order("name_th")).data ?? []) as Subject[];
  let v: Partial<V> = {};
  if (id !== "new") { const { data } = await sb.from("videos").select("*").eq("id", id).maybeSingle(); if (!data) notFound(); v = data as V; }
  return (
    <form action={saveVideo} className="card space-y-3 p-6">
      <Link href="/admin/videos" className="text-sm text-brand-600">← กลับ</Link>
      <h1 className="text-xl font-bold">{id === "new" ? "เพิ่มวิดีโอ" : "แก้ไขวิดีโอ"}</h1>
      {id !== "new" && <input type="hidden" name="id" value={id} />}
      <label className="block text-sm font-medium">ชื่อวิดีโอ<input name="title" required maxLength={200} defaultValue={v.title ?? ""} className={inp} /></label>
      <label className="block text-sm font-medium">ลิงก์วิดีโอ (YouTube หรือไฟล์ .mp4/.webm แบบ https://)<input name="url" required maxLength={500} defaultValue={v.url ?? ""} className={inp} /></label>
      <label className="block text-sm font-medium">วิชา<select name="subject_id" defaultValue={v.subject_id ?? ""} className={inp}><option value="">ไม่ระบุ</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name_th}</option>)}</select></label>
      <label className="block text-sm font-medium">คำอธิบาย<textarea name="description" rows={4} maxLength={2000} defaultValue={v.description ?? ""} className={inp} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={v.published ?? false} />เผยแพร่ให้ทุกคนเห็น</label>
      <button className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white">บันทึก</button>
    </form>
  );
}
