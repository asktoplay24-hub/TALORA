import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveLesson } from "@/app/admin/actions";
import { LEVELS, DIFFS, type Lesson, type Subject } from "@/lib/options";
const inp = "w-full rounded-lg border p-2";
export default async function LessonForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const sb = await createClient();
  const subjects = ((await sb.from("subjects").select("id,slug,name_th").order("name_th")).data ?? []) as Subject[];
  let l: Partial<Lesson> = {};
  if (id !== "new") {
    const { data } = await sb.from("lessons").select("*").eq("id", id).maybeSingle();
    if (!data) notFound(); l = data as Lesson;
  }
  return (
    <form action={saveLesson} className="card space-y-3 p-6">
      <Link href="/admin/lessons" className="text-sm text-brand-600">← กลับ</Link>
      <h1 className="text-xl font-bold">{id === "new" ? "เพิ่มบทเรียน" : "แก้ไขบทเรียน"}</h1>
      {id !== "new" && <input type="hidden" name="id" value={id} />}
      <label className="block text-sm font-medium">ชื่อบทเรียน<input name="title" required maxLength={200} defaultValue={l.title ?? ""} className={inp} /></label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-medium">วิชา<select name="subject_id" defaultValue={l.subject_id ?? ""} className={inp}><option value="">ไม่ระบุ</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name_th}</option>)}</select></label>
        <label className="text-sm font-medium">ระดับ<select name="level" defaultValue={l.level ?? ""} className={inp}><option value="">ไม่ระบุ</option>{LEVELS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <label className="text-sm font-medium">ความยาก<select name="difficulty" defaultValue={l.difficulty ?? ""} className={inp}><option value="">ไม่ระบุ</option>{DIFFS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      </div>
      <label className="block text-sm font-medium">ลิงก์รูปปก (https://…)<input name="cover_url" maxLength={500} defaultValue={l.cover_url ?? ""} className={inp} /></label>
      <label className="block text-sm font-medium">เนื้อหา<textarea name="body" rows={14} defaultValue={l.body ?? ""} className={inp} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={l.published ?? false} />เผยแพร่ให้ทุกคนเห็น</label>
      <button className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white">บันทึก</button>
    </form>
  );
}
