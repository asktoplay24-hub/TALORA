import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
export default function About() {
  const items: [string, string, string][] = [["📚", "บทเรียน", "/lessons"], ["🎬", "วิดีโอการสอน", "/videos"], ["🧠", "เกมฝึกสมอง", "/games"], ["🏆", "Quiz Battle", "/quiz"]];
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-3xl space-y-6 p-6">
        <h1 className="text-3xl font-extrabold">เกี่ยวกับ TALORA</h1>
        <p className="card p-6 leading-relaxed">TALORA คือแพลตฟอร์มการเรียนรู้ออนไลน์ที่ทำให้การเรียนรู้เป็นเรื่องสนุก เรียนได้ทุกที่ทุกเวลา ผ่านบทเรียน วิดีโอ เกมฝึกสมอง และการแข่งขันตอบคำถาม สำหรับนักเรียนระดับประถม มัธยม นักศึกษา และผู้สนใจทั่วไป — Learn More, Grow More.</p>
        <div className="grid gap-3 sm:grid-cols-2">{items.map(([e, t, h]) => <Link key={t} href={h} className="card flex items-center gap-3 p-4"><span className="text-3xl">{e}</span><b>{t}</b></Link>)}</div>
      </main>
    </>
  );
}
