import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import DeleteForm from "@/components/admin/DeleteForm";
import { deleteVideo } from "@/app/admin/actions";
export default async function AdminVideos({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams; const sb = await createClient();
  const rows = ((await sb.from("videos").select("id,title,published").order("created_at", { ascending: false })).data ?? []) as { id: string; title: string; published: boolean }[];
  return (
    <>
      <div className="mb-4 flex items-center justify-between"><h1 className="text-2xl font-bold">จัดการวิดีโอ</h1><Link href="/admin/videos/new" className="rounded-full bg-brand-500 px-5 py-2 font-bold text-white">+ เพิ่มวิดีโอ</Link></div>
      {sp.saved && <p role="status" className="mb-3 rounded-lg bg-green-100 p-2 text-sm">บันทึกแล้ว</p>}
      {sp.error && <p role="alert" className="mb-3 rounded-lg bg-red-100 p-2 text-sm">{sp.error}</p>}
      {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีวิดีโอ (ถ้าขึ้น error ให้รัน 0008_videos.sql ก่อน)</div> : <div className="card divide-y">{rows.map((r) => (
        <div key={r.id} className="flex items-center gap-3 p-3"><div className="min-w-0 flex-1"><b className="block truncate">{r.title}</b><span className="text-xs text-slate-500">{r.published ? "เผยแพร่แล้ว" : "ฉบับร่าง"}</span></div>
          <Link href={`/admin/videos/${r.id}`} className="rounded-full border border-brand-500 px-3 py-1 text-xs text-brand-600">แก้ไข</Link><DeleteForm action={deleteVideo} id={r.id} /></div>))}</div>}
    </>
  );
}
