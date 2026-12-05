import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { thDate, type News } from "@/lib/options";
export default async function NewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const sb = await createClient();
  const { data } = await sb.from("news").select("*").eq("id", id).eq("published", true).maybeSingle();
  if (!data) notFound(); const n = data as News;
  return (
    <>
      <SiteNav />
      <article className="mx-auto max-w-3xl space-y-4 p-6">
        <Link href="/news" className="text-sm text-brand-600">← ข่าวทั้งหมด</Link>
        <h1 className="text-3xl font-extrabold">{n.title}</h1>
        <p className="text-sm text-slate-500">{thDate(n.published_at)}{n.source ? ` · แหล่งที่มา: ${n.source}` : ""}</p>
        <div className="card whitespace-pre-wrap p-6 leading-relaxed">{n.body ?? ""}</div>
      </article>
    </>
  );
}
