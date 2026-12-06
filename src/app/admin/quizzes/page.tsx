import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import DeleteForm from "@/components/admin/DeleteForm";
import { deleteAnyQuiz } from "@/app/admin/actions";
type R = { id: string; title: string; status: string; profiles: { display_name: string | null } | null };
export default async function AdminQuizzes({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams; const sb = await createClient();
  const rows = ((await sb.from("quizzes").select("id,title,status,profiles(display_name)").order("created_at", { ascending: false })).data ?? []) as unknown as R[];
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">ตรวจสอบชุดคำถาม</h1>
      {sp.saved && <p role="status" className="mb-3 rounded-lg bg-green-100 p-2 text-sm">บันทึกแล้ว</p>}
      {sp.error && <p role="alert" className="mb-3 rounded-lg bg-red-100 p-2 text-sm">{sp.error}</p>}
      {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีชุดคำถาม</div> : <div className="card divide-y">{rows.map((r) => (
        <div key={r.id} className="flex items-center gap-3 p-3"><div className="min-w-0 flex-1"><b className="block truncate">{r.title}</b><span className="text-xs text-slate-500">โดย {r.profiles?.display_name ?? "-"} · {r.status === "published" ? "เผยแพร่แล้ว" : "ฉบับร่าง"}</span></div>
          {r.status === "published" && <Link href={`/quiz/${r.id}`} className="text-xs text-brand-600">ดู/เล่น</Link>}<DeleteForm action={deleteAnyQuiz} id={r.id} /></div>))}</div>}
    </>
  );
}
