import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { videoEmbed } from "@/lib/video";
export default async function Watch({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const sb = await createClient();
  const { data: v } = await sb.from("videos").select("title,description,url").eq("id", id).eq("published", true).maybeSingle();
  if (!v) notFound(); const e = videoEmbed(v.url);
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-3xl space-y-4 p-6">
        <Link href="/videos" className="text-sm text-brand-600">← วิดีโอทั้งหมด</Link>
        <h1 className="text-2xl font-extrabold">{v.title}</h1>
        {e?.kind === "youtube" && <iframe className="aspect-video w-full rounded-2xl" src={`https://www.youtube-nocookie.com/embed/${e.id}`} title={v.title} allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />}
        {e?.kind === "file" && <video className="aspect-video w-full rounded-2xl bg-black" src={e.src} controls />}
        {!e && <a href={v.url} target="_blank" rel="noopener noreferrer" className="text-brand-600 underline">เปิดวิดีโอ</a>}
        {v.description && <div className="card whitespace-pre-wrap p-5">{v.description}</div>}
      </main>
    </>
  );
}
