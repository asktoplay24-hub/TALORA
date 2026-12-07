import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Subject } from "@/lib/options";
type Row = { id: string; title: string; description: string | null; subjects: { name_th: string } | null };
export default async function QuizList({ searchParams }: { searchParams: Promise<{ q?: string; subject?: string }> }) {
  const sp = await searchParams; let rows: Row[] = []; let subjects: Subject[] = [];
  if (isSupabaseConfigured) {
    const sb = await createClient();
    subjects = ((await sb.from("subjects").select("id,slug,name_th").order("name_th")).data ?? []) as Subject[];
    let q = sb.from("quizzes").select("id,title,description,subjects(name_th)").eq("status", "published").order("created_at", { ascending: false });
    const s = subjects.find((x) => x.slug === sp.subject); if (s) q = q.eq("subject_id", s.id);
    if (sp.q) q = q.ilike("title", `%${sp.q.slice(0, 100)}%`);
    rows = ((await q).data ?? []) as unknown as Row[];
  }
  const sel = "rounded-lg border p-2 text-sm";
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-5xl space-y-4 p-6">
        <div className="flex items-center justify-between"><h1 className="text-2xl font-bold">TALORA Quiz Battle · Solo</h1><div className="flex gap-2"><Link href="/battle" className="rounded-full bg-sun px-4 py-1.5 text-sm font-bold text-brand-900">Live Battle</Link><Link href="/my/quizzes" className="rounded-full border border-brand-500 px-4 py-1.5 text-sm text-brand-600">ชุดคำถามของฉัน</Link></div></div>
        <form className="flex flex-wrap gap-2"><input name="q" defaultValue={sp.q} placeholder="ค้นหาชุดคำถาม..." className={`${sel} flex-1`} /><select name="subject" defaultValue={sp.subject ?? ""} className={sel}><option value="">ทุกวิชา</option>{subjects.map((s) => <option key={s.id} value={s.slug}>{s.name_th}</option>)}</select><button className="rounded-full bg-brand-500 px-5 text-sm font-bold text-white">ค้นหา</button></form>
        {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีชุดคำถามที่เผยแพร่</div> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map((r) => <Link key={r.id} href={`/quiz/${r.id}`} className="card p-4"><span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-600">{r.subjects?.name_th ?? "ทั่วไป"}</span><b className="mt-2 block">{r.title}</b>{r.description && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{r.description}</p>}</Link>)}</div>}
      </main>
    </>
  );
}
