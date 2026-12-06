import { createClient } from "@/lib/supabase/server";
import { setRole } from "@/app/admin/actions";
import { thDate } from "@/lib/options";
type P = { id: string; display_name: string | null; role: string; points: number; created_at: string };
export default async function Members({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const sp = await searchParams; const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  const rows = ((await sb.from("profiles").select("id,display_name,role,points,created_at").order("created_at", { ascending: false })).data ?? []) as P[];
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">จัดการสมาชิก</h1>
      {sp.saved && <p role="status" className="mb-3 rounded-lg bg-green-100 p-2 text-sm">บันทึกแล้ว</p>}
      {sp.error && <p role="alert" className="mb-3 rounded-lg bg-red-100 p-2 text-sm">{sp.error} (ถ้าเป็น function not found ให้รัน 0009_achievements_admin.sql)</p>}
      <div className="card divide-y">{rows.map((r) => (
        <div key={r.id} className="flex flex-wrap items-center gap-3 p-3">
          <div className="min-w-0 flex-1"><b>{r.display_name ?? "-"}</b>{r.id === user?.id && <span className="ml-1 text-xs text-slate-500">(คุณ)</span>}<span className="block text-xs text-slate-500">สมัคร {thDate(r.created_at)} · {r.points} คะแนน · {r.role === "admin" ? "ผู้ดูแลระบบ" : "สมาชิก"}</span></div>
          {r.id !== user?.id && <form action={setRole}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="role" value={r.role === "admin" ? "member" : "admin"} /><button className="rounded-full border border-brand-500 px-3 py-1 text-xs text-brand-600">{r.role === "admin" ? "ถอดสิทธิ์ Admin" : "ตั้งเป็น Admin"}</button></form>}
        </div>))}</div>
    </>
  );
}
