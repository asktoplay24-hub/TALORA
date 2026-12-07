import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
import BattleHub from "@/components/battle/BattleHub";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
export default async function Battle({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
  const sp = await searchParams;
  const initial = /^[A-Za-z0-9]{6}$/.test(sp.code ?? "") ? (sp.code as string).toUpperCase() : "";
  let loggedIn = false; let quizzes: { id: string; title: string }[] = [];
  if (isSupabaseConfigured) {
    const sb = await createClient(); loggedIn = !!(await sb.auth.getUser()).data.user;
    if (loggedIn) quizzes = ((await sb.from("quizzes").select("id,title").eq("status", "published").order("created_at", { ascending: false }).limit(100)).data ?? []) as { id: string; title: string }[];
  }
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-3xl space-y-4 p-6">
        <h1 className="text-2xl font-bold">Live Battle</h1>
        <p className="text-slate-600">แข่งตอบคำถามพร้อมกันแบบเรียลไทม์ — สร้างห้องแล้วแชร์รหัสหรือ QR Code ให้เพื่อน</p>
        {loggedIn ? <BattleHub quizzes={quizzes} initialCode={initial} /> : <div className="card p-6 text-center">ต้องเข้าสู่ระบบก่อนจึงจะสร้างหรือเข้าร่วมห้องได้ <Link href="/auth/login" className="font-bold text-brand-600 underline">เข้าสู่ระบบ</Link> · <Link href="/auth/register" className="font-bold text-brand-600 underline">สมัครสมาชิก</Link></div>}
      </main>
    </>
  );
}
