import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
export default async function AdminHome() {
  const sb = await createClient();
  const count = async (t: string) => (await sb.from(t).select("id", { count: "exact", head: true })).count ?? 0;
  const [members, lessons, news, quizzes] = await Promise.all([count("profiles"), count("lessons"), count("news"), count("quizzes")]);
  const cards: [string, number, string | null][] = [["สมาชิก", members, "/admin/members"], ["บทเรียน", lessons, "/admin/lessons"], ["ข่าวสาร", news, "/admin/news"], ["ชุดคำถาม", quizzes, "/admin/quizzes"]];
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Admin Dashboard</h1>
      <div className="grid gap-3 sm:grid-cols-4">
        {cards.map(([t, n, href]) => { const inner = <><div className="text-3xl font-extrabold text-brand-600">{n}</div><div className="text-sm text-slate-500">{t}</div></>; return href ? <Link key={t} href={href} className="card p-4">{inner}</Link> : <div key={t} className="card p-4">{inner}</div>; })}
      </div>
    </>
  );
}
