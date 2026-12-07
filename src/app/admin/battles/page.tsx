import { createClient } from "@/lib/supabase/server";
import { thDate } from "@/lib/options";
type R = { code: string; status: string; created_at: string; profiles: { display_name: string | null } | null; battle_players: { count: number }[] };
export default async function AdminBattles() {
  const sb = await createClient();
  const rows = ((await sb.from("battle_rooms").select("code,status,created_at,profiles(display_name),battle_players(count)").order("created_at", { ascending: false }).limit(100)).data ?? []) as unknown as R[];
  const th: Record<string, string> = { lobby: "รอผู้เล่น", playing: "กำลังแข่ง", finished: "จบแล้ว" };
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">ตรวจสอบห้อง Live Battle</h1>
      {rows.length === 0 ? <div className="card p-8 text-center text-slate-500">ยังไม่มีห้อง (ต้องรัน 0010_live_battle.sql ก่อน)</div> : <div className="card divide-y">{rows.map((r) => (
        <div key={r.code} className="flex items-center gap-3 p-3"><b className="w-20 tracking-widest">{r.code}</b><span className="flex-1 text-sm">โดย {r.profiles?.display_name ?? "-"} · {r.battle_players?.[0]?.count ?? 0} ผู้เล่น</span><span className="text-xs text-slate-500">{th[r.status] ?? r.status} · {thDate(r.created_at)}</span></div>))}</div>}
    </>
  );
}
