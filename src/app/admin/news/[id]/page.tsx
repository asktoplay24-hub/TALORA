import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveNews } from "@/app/admin/actions";
import type { News } from "@/lib/options";
const inp = "w-full rounded-lg border p-2";
export default async function NewsForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const sb = await createClient();
  let n: Partial<News> = {};
  if (id !== "new") { const { data } = await sb.from("news").select("*").eq("id", id).maybeSingle(); if (!data) notFound(); n = data as News; }
  return (
    <form action={saveNews} className="card space-y-3 p-6">
      <Link href="/admin/news" className="text-sm text-brand-600">← กลับ</Link>
      <h1 className="text-xl font-bold">{id === "new" ? "เพิ่มข่าว" : "แก้ไขข่าว"}</h1>
      {id !== "new" && <input type="hidden" name="id" value={id} />}
      <label className="block text-sm font-medium">หัวข้อ<input name="title" required maxLength={200} defaultValue={n.title ?? ""} className={inp} /></label>
      <label className="block text-sm font-medium">แหล่งที่มา (ถ้ามี)<input name="source" maxLength={300} defaultValue={n.source ?? ""} className={inp} /></label>
      <label className="block text-sm font-medium">เนื้อหา<textarea name="body" rows={12} defaultValue={n.body ?? ""} className={inp} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={n.published ?? false} />เผยแพร่ให้ทุกคนเห็น</label>
      <button className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white">บันทึก</button>
    </form>
  );
}
