import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { thDate, type News } from "@/lib/options";
export default async function NewsList() {
  let rows: News[] = [];
  if (isSupabaseConfigured) { const sb = await createClient(); rows = ((await sb.from("news").select("id,title,published_at,source").eq("published", true).order("published_at", { ascending: false })).data ?? []) as News[]; }
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-3xl space-y-4 p-6">
        <h1 className="text-2xl font-bold">ข่าวสารและบทความ</h1>
        {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีข่าวสาร</div> : <div className="card divide-y">{rows.map((n) => <Link key={n.id} href={`/news/${n.id}`} className="block p-4"><b>{n.title}</b><span className="block text-xs text-slate-500">{thDate(n.published_at)}</span></Link>)}</div>}
      </main>
    </>
  );
}
