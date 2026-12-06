import Link from "next/link";
import { redirect } from "next/navigation";
import SiteNav from "@/components/layout/SiteNav";
import DeleteForm from "@/components/admin/DeleteForm";
import { createClient } from "@/lib/supabase/server";
import { deleteQuiz } from "@/app/my/actions";
export default async function MyQuizzes({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const sp = await searchParams; const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/auth/login");
  const rows = ((await sb.from("quizzes").select("id,title,status").eq("owner_id", user.id).order("created_at", { ascending: false })).data ?? []) as { id: string; title: string; status: string }[];
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-3xl space-y-4 p-6">
        <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">ชุดคำถามของฉัน</h1><Link href="/my/quizzes/new" className="rounded-full bg-brand-500 px-5 py-2 font-bold text-white">+ สร้างชุดคำถาม</Link></div>
        {sp.saved && <p role="status" className="rounded-lg bg-green-100 p-2 text-sm">บันทึกแล้ว</p>}
        {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">คุณยังไม่ได้สร้างชุดคำถาม</div> : <div className="card divide-y">{rows.map((r) => (
          <div key={r.id} className="flex items-center gap-3 p-3"><div className="min-w-0 flex-1"><b className="block truncate">{r.title}</b><span className="text-xs text-slate-500">{r.status === "published" ? "เผยแพร่แล้ว" : "ฉบับร่าง"}</span></div>
            {r.status === "published" && <Link href={`/quiz/${r.id}`} className="text-xs text-brand-600">เล่น</Link>}
            <Link href={`/my/quizzes/${r.id}`} className="rounded-full border border-brand-500 px-3 py-1 text-xs text-brand-600">แก้ไข</Link><DeleteForm action={deleteQuiz} id={r.id} /></div>))}</div>}
      </main>
    </>
  );
}
