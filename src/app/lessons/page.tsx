import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { LEVELS, DIFFS, label, type Lesson, type Subject } from "@/lib/options";
export default async function Lessons({ searchParams }: { searchParams: Promise<{ q?: string; subject?: string; level?: string }> }) {
  const sp = await searchParams;
  let subjects: Subject[] = []; let lessons: Lesson[] = [];
  if (isSupabaseConfigured) {
    const sb = await createClient();
    subjects = ((await sb.from("subjects").select("id,slug,name_th").order("name_th")).data ?? []) as Subject[];
    let q = sb.from("lessons").select("id,title,level,difficulty,subject_id,created_at,published,body,cover_url,subjects(name_th)").eq("published", true).order("created_at", { ascending: false });
    const subj = subjects.find((s) => s.slug === sp.subject);
    if (subj) q = q.eq("subject_id", subj.id);
    if (sp.level && LEVELS.some(([k]) => k === sp.level)) q = q.eq("level", sp.level);
    if (sp.q) q = q.ilike("title", `%${sp.q.slice(0, 100)}%`);
    lessons = ((await q).data ?? []) as unknown as Lesson[];
  }
  const sel = "rounded-lg border p-2 text-sm";
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-5xl space-y-4 p-6">
        <h1 className="text-2xl font-bold">บทเรียน</h1>
        <form className="flex flex-wrap gap-2">
          <input name="q" defaultValue={sp.q} placeholder="ค้นหาบทเรียน..." className={`${sel} flex-1`} />
          <select name="subject" defaultValue={sp.subject ?? ""} className={sel}><option value="">ทุกวิชา</option>{subjects.map((s) => <option key={s.id} value={s.slug}>{s.name_th}</option>)}</select>
          <select name="level" defaultValue={sp.level ?? ""} className={sel}><option value="">ทุกระดับ</option>{LEVELS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
          <button className="rounded-full bg-brand-500 px-5 text-sm font-bold text-white">ค้นหา</button>
        </form>
        {lessons.length === 0 ? <div className="card p-8 text-center text-slate-500">ไม่พบบทเรียน</div> : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{lessons.map((l) => (
            <Link key={l.id} href={`/lessons/${l.id}`} className="card p-4">
              <div className="mb-2 flex flex-wrap gap-1 text-xs"><span className="rounded-full bg-brand-100 px-2 py-0.5 text-brand-600">{l.subjects?.name_th ?? "ทั่วไป"}</span>{l.level && <span className="rounded-full bg-sky-100 px-2 py-0.5">{label(LEVELS, l.level)}</span>}{l.difficulty && <span className="rounded-full bg-amber-100 px-2 py-0.5">{label(DIFFS, l.difficulty)}</span>}</div>
              <b>{l.title}</b>
            </Link>))}</div>)}
      </main>
    </>
  );
}
