import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type Hit = { href: string; title: string; text?: string; tag?: string };
const STATIC: Hit[] = [
  { href: "/games/memory", title: "เกมความจำ", text: "เปิดการ์ดและจำตำแหน่งให้ครบทุกคู่ เกมฝึกสมอง" }, { href: "/games/matching", title: "เกมจับคู่", text: "จับคู่คำศัพท์อังกฤษกับความหมายไทย เกมฝึกสมอง" },
  { href: "/games/math", title: "เกมคณิตศาสตร์", text: "ฝึกคิดเลขเร็ว 10 ข้อ เกมฝึกสมอง" }, { href: "/games/logic", title: "เกมตรรกะ", text: "หาตัวเลขถัดไปของลำดับ เกมฝึกสมอง" },
  { href: "/quiz", title: "Quiz Battle (Solo)", text: "เลือกชุดคำถามแล้วแข่งกับเวลา" }, { href: "/battle", title: "Live Battle", text: "แข่งตอบคำถามพร้อมกันแบบเรียลไทม์ ห้องแข่งขัน รหัสห้อง" },
  { href: "/achievements", title: "ความสำเร็จ", text: "สะสมเหรียญและความคืบหน้า" }, { href: "/about", title: "เกี่ยวกับเรา", text: "เกี่ยวกับ TALORA แพลตฟอร์มการเรียนรู้ออนไลน์" },
  { href: "/videos", title: "วิดีโอการสอน", text: "รวมวิดีโอประกอบการเรียน" }, { href: "/lessons", title: "บทเรียนทั้งหมด", text: "บทเรียนทุกวิชา" }, { href: "/news", title: "ข่าวสารและบทความ", text: "ประกาศและบทความล่าสุด" },
];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function snippet(text: string | null | undefined, q: string) {
  if (!text) return "";
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text.slice(0, 140);
  return (i > 40 ? "…" : "") + text.slice(Math.max(0, i - 40), i + 120);
}
function Hl({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  return <>{text.split(new RegExp(`(${esc(q)})`, "gi")).map((p, i) => (p.toLowerCase() === q.toLowerCase() ? <mark key={i} className="rounded bg-sun/40 px-0.5">{p}</mark> : <span key={i}>{p}</span>))}</>;
}
function Group({ title, hits, q }: { title: string; hits: Hit[]; q: string }) {
  if (!hits.length) return null;
  return (
    <section className="space-y-2"><h2 className="font-bold">{title} <span className="text-sm font-normal text-slate-500">({hits.length})</span></h2>
      <div className="card divide-y">{hits.map((h) => <Link key={h.href} href={h.href} className="block p-3 hover:bg-brand-50"><b><Hl text={h.title} q={q} /></b>{h.tag && <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-600">{h.tag}</span>}{h.text && <p className="text-sm text-slate-500"><Hl text={h.text} q={q} /></p>}</Link>)}</div>
    </section>
  );
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().replace(/\s+/g, " ").slice(0, 100);
  const safe = q.replace(/[%_\\,()"'*]/g, " ").trim();
  const pat = `"%${safe}%"`;
  let lessons: Hit[] = [], videos: Hit[] = [], quizzes: Hit[] = [], news: Hit[] = [];
  const other = q ? STATIC.filter((s) => `${s.title} ${s.text}`.toLowerCase().includes(q.toLowerCase())) : [];
  if (safe && isSupabaseConfigured) {
    const sb = await createClient();
    const [l, v, z, n] = await Promise.all([
      sb.from("lessons").select("id,title,body,subjects(name_th)").eq("published", true).or(`title.ilike.${pat},body.ilike.${pat}`).limit(20),
      sb.from("videos").select("id,title,description").eq("published", true).or(`title.ilike.${pat},description.ilike.${pat}`).limit(20),
      sb.from("quizzes").select("id,title,description").eq("status", "published").or(`title.ilike.${pat},description.ilike.${pat}`).limit(20),
      sb.from("news").select("id,title,body").eq("published", true).or(`title.ilike.${pat},body.ilike.${pat}`).limit(20),
    ]);
    lessons = ((l.data ?? []) as unknown as { id: string; title: string; body: string | null; subjects: { name_th: string } | null }[]).map((r) => ({ href: `/lessons/${r.id}`, title: r.title, text: snippet(r.body, safe), tag: r.subjects?.name_th }));
    videos = ((v.data ?? []) as { id: string; title: string; description: string | null }[]).map((r) => ({ href: `/videos/${r.id}`, title: r.title, text: snippet(r.description, safe) }));
    quizzes = ((z.data ?? []) as { id: string; title: string; description: string | null }[]).map((r) => ({ href: `/quiz/${r.id}`, title: r.title, text: snippet(r.description, safe) }));
    news = ((n.data ?? []) as { id: string; title: string; body: string | null }[]).map((r) => ({ href: `/news/${r.id}`, title: r.title, text: snippet(r.body, safe) }));
  }
  const total = lessons.length + videos.length + quizzes.length + news.length + other.length;
  return (
    <>
      <SiteNav query={q} />
      <main className="mx-auto max-w-3xl space-y-5 p-6">
        <h1 className="text-2xl font-bold">{q ? <>ผลการค้นหา “{q}”</> : "ค้นหา"}</h1>
        {!q && <p className="text-slate-600">พิมพ์คำที่ต้องการในช่องค้นหาด้านบน ค้นได้ทั้งบทเรียน วิดีโอ ชุดคำถาม ข่าวสาร และเกม</p>}
        {q && total === 0 && <div className="card space-y-2 p-8 text-center"><p>ไม่พบผลลัพธ์สำหรับ “{q}”</p><p className="text-sm text-slate-500">ลองใช้คำอื่น หรือคำที่สั้นลง</p></div>}
        {q && total > 0 && <p className="text-sm text-slate-500">พบ {total} รายการ</p>}
        <Group title="บทเรียน" hits={lessons} q={safe} /><Group title="วิดีโอ" hits={videos} q={safe} /><Group title="ชุดคำถาม" hits={quizzes} q={safe} />
        <Group title="ข่าวสาร" hits={news} q={safe} /><Group title="เกมและหน้าอื่นๆ" hits={other} q={safe} />
      </main>
    </>
  );
}
