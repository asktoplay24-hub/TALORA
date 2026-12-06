/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { videoEmbed } from "@/lib/video";
type Row = { id: string; title: string; url: string; subjects: { name_th: string } | null };
export default async function Videos() {
  let rows: Row[] = [];
  if (isSupabaseConfigured) { const sb = await createClient(); rows = ((await sb.from("videos").select("id,title,url,subjects(name_th)").eq("published", true).order("created_at", { ascending: false })).data ?? []) as unknown as Row[]; }
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-5xl space-y-4 p-6">
        <h1 className="text-2xl font-bold">วิดีโอการสอน</h1>
        {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีวิดีโอ — Admin เพิ่มได้ที่ /admin/videos</div> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map((r) => { const e = videoEmbed(r.url); return (
          <Link key={r.id} href={`/videos/${r.id}`} className="card overflow-hidden">
            {e?.kind === "youtube" ? <img src={`https://img.youtube.com/vi/${e.id}/mqdefault.jpg`} alt="" className="aspect-video w-full object-cover" /> : <div className="flex aspect-video items-center justify-center bg-brand-100 text-4xl">▶</div>}
            <div className="p-3"><span className="text-xs text-brand-600">{r.subjects?.name_th ?? "ทั่วไป"}</span><b className="block">{r.title}</b></div>
          </Link>); })}</div>}
      </main>
    </>
  );
}
