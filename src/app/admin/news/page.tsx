import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import DeleteForm from "@/components/admin/DeleteForm";
import { deleteNews } from "@/app/admin/actions";
import { thDate, type News } from "@/lib/options";
export default async function AdminNews({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams; const sb = await createClient();
  const rows = ((await sb.from("news").select("id,title,published,published_at").order("published_at", { ascending: false })).data ?? []) as News[];
  return (
    <>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">จัดการข่าวสาร</h1><Link href="/admin/news/new" className="rounded-full bg-brand-500 px-5 py-2 font-bold text-white">+ เพิ่มข่าว</Link></div>
      {sp.saved && <p role="status" className="mb-3 rounded-lg bg-green-100 p-2 text-sm">บันทึกแล้ว</p>}
      {sp.error && <p role="alert" className="mb-3 rounded-lg bg-red-100 p-2 text-sm">{sp.error}</p>}
      {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีข่าว</div> : (
        <div className="card divide-y">{rows.map((r) => (
          <div key={r.id} className="flex items-center gap-3 p-3">
            <div className="min-w-0 flex-1"><b className="block truncate">{r.title}</b><span className="text-xs text-slate-500">{thDate(r.published_at)} · {r.published ? "เผยแพร่แล้ว" : "ฉบับร่าง"}</span></div>
            <Link href={`/admin/news/${r.id}`} className="rounded-full border border-brand-500 px-3 py-1 text-xs text-brand-600">แก้ไข</Link>
            <DeleteForm action={deleteNews} id={r.id} />
          </div>))}</div>)}
    </>
  );
}
