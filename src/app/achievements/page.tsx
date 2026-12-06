import Link from "next/link";
import SiteNav from "@/components/layout/SiteNav";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
type Row = { id: string; name_th: string; description_th: string; icon: string; threshold: number; progress: number; earned: boolean };
export default async function Achievements() {
  let rows: Row[] = []; let loggedIn = false;
  if (isSupabaseConfigured) {
    const sb = await createClient();
    loggedIn = !!(await sb.auth.getUser()).data.user;
    rows = ((await sb.rpc("my_achievements")).data ?? []) as Row[];
  }
  return (
    <>
      <SiteNav />
      <main className="mx-auto max-w-4xl space-y-4 p-6">
        <h1 className="text-2xl font-bold">ความสำเร็จ</h1>
        {!loggedIn && <p className="rounded-lg bg-amber-100 p-3 text-sm">เข้าสู่ระบบเพื่อสะสมความสำเร็จ — <Link href="/auth/login" className="underline">เข้าสู่ระบบ</Link> หรือ <Link href="/auth/register" className="underline">สมัครสมาชิก</Link></p>}
        {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีรายการความสำเร็จ (ให้รัน 0009_achievements_admin.sql)</div> : (
          <div className="grid gap-4 sm:grid-cols-2">{rows.map((r) => (
            <div key={r.id} className={`card flex gap-4 p-4 ${r.earned ? "" : "opacity-70"}`}>
              <span className={`text-4xl ${r.earned ? "" : "grayscale"}`}>{r.icon}</span>
              <div className="min-w-0 flex-1"><b>{r.name_th}</b>{r.earned && <span className="ml-2 text-xs text-green-600">ได้รับแล้ว</span>}<p className="text-sm text-slate-500">{r.description_th}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-brand-100"><div className="h-full bg-brand-500" style={{ width: `${Math.min(100, (r.progress / r.threshold) * 100)}%` }} /></div>
                <span className="text-xs text-slate-500">{Math.min(r.progress, r.threshold)}/{r.threshold}</span></div>
            </div>))}</div>)}
      </main>
    </>
  );
}
