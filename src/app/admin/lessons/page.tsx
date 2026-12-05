import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import DeleteForm from "@/components/admin/DeleteForm";
import { deleteLesson } from "@/app/admin/actions";
import { thDate } from "@/lib/options";
export default async function AdminLessons({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams; const sb = await createClient();
  const { data } = await sb.from("lessons").select("id,title,published,created_at").order("created_at", { ascending: false });
  const rows = (data ?? []) as { id: string; title: string; published: boolean; created_at: string }[];
  return (
    <>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">จัดการบทเรียน</h1><Link href="/admin/lessons/new" className="rounded-full bg-brand-500 px-5 py-2 font-bold text-white">+ เพิ่มบทเรียน</Link></div>
      {sp.saved && <p role="status" className="mb-3 rounded-lg bg-green-100 p-2 text-sm">บันทึกแล้ว</p>}
      {sp.error && <p role="alert" className="mb-3 rounded-lg bg-red-100 p-2 text-sm">{sp.error}</p>}
      {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีบทเรียน กด “เพิ่มบทเรียน” เพื่อเริ่มต้น</div> : (
        <div className="card divide-y">{rows.map((r) => (
          <div key={r.id} className="flex items-center gap-3 p-3">
            <div className="min-w-0 flex-1"><b className="block truncate">{r.title}</b><span className="text-xs text-slate-500">{thDate(r.created_at)} · {r.published ? "เผยแพร่แล้ว" : "ฉบับร่าง"}</span></div>
            <Link href={`/admin/lessons/${r.id}`} className="rounded-full border border-brand-500 px-3 py-1 text-xs text-brand-600">แก้ไข</Link>
            <DeleteForm action={deleteLesson} id={r.id} />
          </div>))}</div>)}
    </>
  );
}
