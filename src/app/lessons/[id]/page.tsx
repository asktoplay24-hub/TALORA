/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { LEVELS, DIFFS, label, thDate, type Lesson } from "@/lib/options";
export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const sb = await createClient();
  const { data } = await sb.from("lessons").select("*,subjects(name_th)").eq("id", id).eq("published", true).maybeSingle();
  if (!data) notFound(); const l = data as unknown as Lesson;
  return (
    <>
      <SiteNav />
      <article className="mx-auto max-w-3xl space-y-4 p-6">
        <Link href="/lessons" className="text-sm text-brand-600">← บทเรียนทั้งหมด</Link>
        <h1 className="text-3xl font-extrabold">{l.title}</h1>
        <p className="text-sm text-slate-500">{[l.subjects?.name_th, label(LEVELS, l.level), label(DIFFS, l.difficulty), thDate(l.created_at)].filter(Boolean).join(" · ")}</p>
        {l.cover_url && <img src={l.cover_url} alt="" className="w-full rounded-2xl" />}
        <div className="card whitespace-pre-wrap p-6 leading-relaxed">{l.body ?? "ยังไม่มีเนื้อหา"}</div>
      </article>
    </>
  );
}
