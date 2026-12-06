import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
const games: [string, string, string, string][] = [["memory", "🧠", "เกมความจำ", "เปิดการ์ดและจำตำแหน่งให้ครบทุกคู่"], ["matching", "🧩", "เกมจับคู่", "จับคู่คำศัพท์อังกฤษกับความหมายไทย"], ["math", "➕", "เกมคณิตศาสตร์", "ฝึกคิดเลขเร็ว 10 ข้อ"], ["logic", "💡", "เกมตรรกะ", "หาตัวเลขถัดไปของลำดับ"]];
export default function Games() {
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-4xl space-y-4 p-6">
        <h1 className="text-2xl font-bold">เกมฝึกสมอง</h1>
        <div className="grid gap-4 sm:grid-cols-2">{games.map(([s, e, t, d]) => <Link key={s} href={`/games/${s}`} className="card flex items-center gap-4 p-5"><span className="text-5xl">{e}</span><div><b className="text-lg">{t}</b><p className="text-sm text-slate-500">{d}</p></div></Link>)}</div>
      </main>
    </>
  );
}
