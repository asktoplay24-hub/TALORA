/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { House, BookOpen, ChevronDown, PlayCircle, Gamepad2, Trophy, Newspaper, Info, Search, Star, ChevronRight, ArrowRight, Megaphone, Play } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import AuthButtons from "@/components/layout/AuthButtons";
import MobileMenu from "@/components/layout/MobileMenu";
import { NAV } from "@/lib/nav";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { heroLeft, heroSeam, quizBg, subjects, games } from "@/lib/ui-assets";

const nav = [
  { t: "หน้าหลัก", I: House, href: "/", active: true }, { t: "บทเรียน", I: BookOpen, href: "/lessons", dd: true },
  { t: "วิดีโอการสอน", I: PlayCircle, href: "/videos" }, { t: "เกมฝึกสมอง", I: Gamepad2, href: "/games" },
  { t: "Quiz Battle", I: Trophy, href: "/quiz" }, { t: "ข่าวสาร", I: Newspaper, href: "/news" }, { t: "เกี่ยวกับเรา", I: Info, href: "/about" },
];
const features = [
  { t: "บทเรียนคุณภาพ", d: "สรุปเข้าใจง่าย ครบทุกวิชา", img: "f-book", href: "/lessons" }, { t: "วิดีโอการสอน", d: "เรียนรู้ได้ทุกที่ ทุกเวลา", img: "f-video", href: "/videos" },
  { t: "เกมฝึกสมอง", d: "สนุกกับเกมที่ช่วยพัฒนา", img: "f-game", href: "/games" }, { t: "Quiz Battle", d: "แข่งขันตอบคำถามสุดมันส์", img: "f-trophy", href: "/quiz" },
  { t: "สะสมความสำเร็จ", d: "เก็บคะแนน รับเหรียญรางวัล", img: "f-star", href: "/achievements" },
];
const fade = { WebkitMaskImage: "linear-gradient(to right, transparent, #000 30%)", maskImage: "linear-gradient(to right, transparent, #000 30%)" };

function Head({ icon, title, href }: { icon: React.ReactNode; title: string; href: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-lg font-bold">{icon}{title}</h2>
      <Link href={href} className="flex items-center gap-1 text-xs font-semibold text-indigo-700">ดูทั้งหมด <ArrowRight size={13} /></Link>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <div className="rounded-xl border border-dashed border-brand-100 bg-white p-5 text-center text-sm text-slate-500">{text}</div>;
}

export default async function Home() {
  let lessons: { id: string; title: string }[] = [];
  let news: { id: string; title: string }[] = [];
  if (isSupabaseConfigured) {
    const sb = await createClient();
    lessons = (await sb.from("lessons").select("id,title").eq("published", true).order("created_at", { ascending: false }).limit(3)).data ?? [];
    news = (await sb.from("news").select("id,title").eq("published", true).order("published_at", { ascending: false }).limit(3)).data ?? [];
  }
  return (
    <div className="bg-gradient-to-b from-white to-brand-50">
      <header className="sticky top-0 z-30 flex items-center gap-3 bg-white px-4 py-2 shadow-sm">
        <MobileMenu />
        <Link href="/"><img src="/ui/logo.png" alt="TALORA" className="h-11 w-auto" /></Link>
        <nav className="ml-2 hidden flex-1 items-center gap-0.5 text-[13px] font-semibold lg:flex 2xl:ml-4 2xl:gap-1 2xl:text-sm">
          {nav.map(({ t, I, href, active, dd }) => {
            const cls = `flex items-center gap-1.5 rounded-xl px-3 py-2 ${active ? "bg-brand-100 text-brand-600" : "hover:bg-brand-50"}`;
            const inner = <><I size={17} className="hidden 2xl:block" />{t}{dd && <ChevronDown size={13} />}</>;
            if (!dd) return <Link key={t} href={href} className={cls}>{inner}</Link>;
            return (
              <div key={t} className="group relative">
                <Link href={href} className={cls}>{inner}</Link>
                <div className="invisible absolute left-0 top-full z-40 min-w-44 rounded-xl bg-white p-2 opacity-0 shadow-soft transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  <Link href="/lessons" className="block rounded-lg px-3 py-2 hover:bg-brand-50">ทุกวิชา</Link>
                  {subjects.map((x) => <Link key={x.label} href={`/lessons?subject=${x.img.replace("/ui/s-", "").replace(".png", "")}`} className="block rounded-lg px-3 py-2 hover:bg-brand-50">{x.label}</Link>)}
                </div>
              </div>
            );
          })}
        </nav>
        <form action="/lessons" className="ml-auto hidden items-center rounded-full border border-brand-100 bg-white px-4 xl:flex"><input name="q" placeholder="ค้นหาบทเรียน..." className="w-36 py-2 text-sm outline-none 2xl:w-44" /><Search size={16} className="text-slate-500" /></form>
        <div className="ml-auto xl:ml-0"><AuthButtons /></div>
      </header>

      {!isSupabaseConfigured && <div role="alert" className="bg-amber-100 px-4 py-2 text-center text-sm">ยังไม่ได้ตั้งค่า Supabase — ดู FINAL_SETUP.md</div>}

      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(90deg, ${heroLeft}, ${heroSeam} 55%)` }}>
        <div className="relative z-10 mx-auto flex min-h-[340px] max-w-[1672px] flex-col justify-center px-6 py-10 lg:px-[6.5%]">
          <h1 className="text-6xl font-black italic leading-none drop-shadow-[0_4px_0_rgba(30,27,75,.35)] md:text-8xl">TALORA <span className="text-3xl text-sun md:text-5xl">✦</span></h1>
          <p className="mt-3 text-3xl font-extrabold italic drop-shadow md:text-5xl">Learn More, <span className="text-sun">Grow More.</span></p>
          <p className="mt-4 max-w-xl text-sm font-medium leading-relaxed md:text-base">แพลตฟอร์มการเรียนรู้ออนไลน์ ที่จะทำให้การเรียนรู้เป็นเรื่องสนุก<br />เรียนได้ทุกที่ ทุกเวลา พร้อมพัฒนาความรู้ไปด้วยกัน!</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/lessons" className="flex items-center gap-2 rounded-full bg-sun px-7 py-3 font-bold text-brand-900 shadow-lg hover:brightness-105"><Play size={16} fill="currentColor" />เริ่มต้นเรียนรู้เลย</Link>
            <Link href="/videos" className="flex items-center gap-2 rounded-full border-2 border-white/80 px-7 py-3 font-semibold hover:bg-white/10"><Play size={16} />ดูวิดีโอแนะนำ</Link>
          </div>
        </div>
        <img src="/ui/hero-art.png" alt="" className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-auto max-w-[62%] object-cover object-left md:block" style={fade} />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white/70 to-transparent" />
      </section>

      <main className="mx-auto max-w-[1672px] space-y-5 px-4 pb-8 lg:px-[2.9%]">
        <div className="relative z-10 -mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {features.map((f) => (
            <Link key={f.t} href={f.href} className="card flex items-center gap-3 p-4">
              <img src={`/ui/${f.img}.png`} alt="" className="h-12 w-12 object-contain" />
              <div className="min-w-0 flex-1"><b className="block text-[15px]">{f.t}</b><span className="text-xs text-slate-500">{f.d}</span></div>
              <ChevronRight size={16} className="shrink-0 text-slate-400" />
            </Link>
          ))}
        </div>

        <div className="grid gap-4 lg:grid-cols-[605fr_500fr_467fr]">
          <section className="card p-4">
            <Head icon={<Star className="fill-sun text-sun" />} title="วิชาแนะนำ" href="/lessons" />
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {subjects.map((s) => <Link key={s.label} href={`/lessons?subject=${s.img.replace("/ui/s-", "").replace(".png", "")}`} className="rounded-xl p-2 text-center transition hover:-translate-y-1" style={{ background: s.bg }}><img src={s.img} alt="" className="mx-auto h-14 object-contain" /><span className="mt-1 block text-xs font-bold">{s.label}</span></Link>)}
            </div>
          </section>
          <section className="relative flex min-h-[165px] flex-col justify-center overflow-hidden rounded-2xl p-6 text-white shadow-soft" style={{ background: `linear-gradient(120deg, #6d28d9, ${quizBg})` }}>
            <img src="/ui/quiz-art.png" alt="" className="pointer-events-none absolute inset-y-0 right-0 h-full w-auto" style={fade} />
            <h2 className="relative flex items-center gap-2 text-xl font-extrabold"><Trophy className="text-sun" />TALORA Quiz Battle</h2>
            <p className="relative mt-2 max-w-[60%] text-sm">ตอบคำถาม แข่งขันกับเพื่อน<br />ได้ทั้งแบบ Live และ Solo!</p>
            <Link href="/quiz" className="relative mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-sun px-5 py-2 text-sm font-bold text-brand-900">เริ่มเล่นเลย <ArrowRight size={15} /></Link>
          </section>
          <section className="card p-4">
            <Head icon={<Gamepad2 className="text-brand-500" />} title="เกมฝึกสมองยอดนิยม" href="/games" />
            <div className="grid grid-cols-4 gap-2">
              {games.map((g) => <Link key={g.label} href={`/games/${g.img.replace("/ui/g-", "").replace(".png", "")}`} className="rounded-xl p-1.5 text-center transition hover:-translate-y-1" style={{ background: g.bg }}><img src={g.img} alt="" className="mx-auto h-14 object-contain" /><span className="mt-1 block text-[11px] font-bold">{g.label}</span></Link>)}
            </div>
          </section>
        </div>

        <div className="grid gap-4 lg:grid-cols-[513fr_551fr_496fr]">
          <section><Head icon={<BookOpen className="text-brand-500" />} title="บทเรียนล่าสุด" href="/lessons" />
            {lessons.length ? <div className="card divide-y">{lessons.map((l) => <Link key={l.id} href={`/lessons/${l.id}`} className="block p-4 font-semibold">{l.title}</Link>)}</div> : <Empty text="ยังไม่มีบทเรียน — Admin เพิ่มได้ที่ /admin" />}
          </section>
          <section><Head icon={<Megaphone className="text-brand-500" />} title="ข่าวสารและบทความ" href="/news" />
            {news.length ? <div className="card divide-y">{news.map((n) => <Link key={n.id} href={`/news/${n.id}`} className="block p-4 font-semibold">{n.title}</Link>)}</div> : <Empty text="ยังไม่มีข่าวสาร" />}
          </section>
          <section className="relative flex min-h-[150px] flex-col justify-center overflow-hidden rounded-2xl bg-gradient-to-r from-brand-600 to-fuchsia-500 p-6 text-white shadow-soft">
            <img src="/ui/join-art.png" alt="" className="pointer-events-none absolute inset-y-0 right-0 h-full w-auto" style={fade} />
            <h2 className="relative text-xl font-extrabold leading-snug">มาเป็นส่วนหนึ่งกับ<br />ชุมชนการเรียนรู้ของเรา!</h2>
            <p className="relative mt-1 max-w-[62%] text-xs">สมัครสมาชิกวันนี้ เพื่อรับสิทธิ์พิเศษมากมาย</p>
            <Link href="/auth/register" className="relative mt-3 inline-flex w-fit items-center gap-1 rounded-full bg-white px-5 py-2 text-sm font-bold text-brand-600">สมัครสมาชิกฟรี <ArrowRight size={15} /></Link>
          </section>
        </div>
      </main>

      <footer className="flex flex-wrap items-center gap-4 bg-brand-900 px-6 py-4 text-sm text-white">
        <img src="/ui/footer-logo.png" alt="TALORA" className="h-10 w-auto" />
        <nav className="mx-auto flex flex-wrap gap-x-4 gap-y-1 font-medium">{NAV.map(([t, h]) => <Link key={t} href={h}>{t}</Link>)}</nav>
        <span className="text-xs">© 2025 TALORA. สงวนลิขสิทธิ์</span>
      </footer>
    </div>
  );
}
