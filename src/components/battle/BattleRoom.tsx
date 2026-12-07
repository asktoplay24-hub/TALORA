"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Player = { name: string | null; score: number | null; answered: boolean; me: boolean };
type State = {
  status: "lobby" | "playing" | "finished"; code: string; is_host: boolean; quiz_title: string; total: number; index: number; max_players: number;
  server_now: string; started_at: string | null; reveal: boolean; correct_option: string | null; answered_count: number;
  question: { id: string; prompt: string; seconds: number; points: number; options: { id: string; label: string }[] } | null;
  my_answer: { option_id: string; is_correct: boolean | null; points: number | null } | null; players: Player[];
};

export default function BattleRoom({ code }: { code: string }) {
  const [sb] = useState(() => createClient());
  const [d, setD] = useState<State | null>(null); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now()); const offset = useRef(0); const ch = useRef<ReturnType<typeof sb.channel> | null>(null);
  const [qr, setQr] = useState(""); const expiredFor = useRef("");

  const refresh = useCallback(async () => {
    const { data, error } = await sb.rpc("battle_state", { p_code: code });
    if (error) return setErr(error.message);
    const s = data as State; offset.current = Date.parse(s.server_now) - Date.now(); setD(s); setErr("");
  }, [sb, code]);
  const ping = () => { void ch.current?.send({ type: "broadcast", event: "tick", payload: {} }); };

  useEffect(() => {
    void refresh();
    const c = sb.channel(`battle:${code}`).on("broadcast", { event: "tick" }, () => { void refresh(); }).subscribe(); ch.current = c;
    const poll = setInterval(() => { void refresh(); }, 3000); const tick = setInterval(() => setNow(Date.now()), 250);
    return () => { clearInterval(poll); clearInterval(tick); void sb.removeChannel(c); };
  }, [sb, code, refresh]);
  useEffect(() => {
    if (d?.status !== "lobby") return; let alive = true;
    void import("qrcode").then((m) => m.toDataURL(`${location.origin}/battle?code=${code}`, { margin: 1, width: 220 })).then((u) => { if (alive) setQr(u); });
    return () => { alive = false; };
  }, [d?.status, code]);

  const remaining = d?.question && d.started_at ? Math.max(0, d.question.seconds - (now + offset.current - Date.parse(d.started_at)) / 1000) : 0;
  useEffect(() => { if (d?.question && !d.reveal && remaining <= 0 && expiredFor.current !== d.question.id) { expiredFor.current = d.question.id; void refresh(); } }, [remaining, d, refresh]);

  async function run(fn: string, args: Record<string, unknown>) {
    setBusy(true); setErr(""); const { error } = await sb.rpc(fn, args); setBusy(false);
    if (error) return setErr(error.message); await refresh(); ping();
  }
  async function joinNow() { await run("battle_join", { p_code: code }); }

  if (!d) return (
    <div className="card mx-auto max-w-md space-y-3 p-6 text-center">
      {err ? <><p role="alert" className="text-red-600">{err}</p>{err.includes("ไม่มีสิทธิ์") && <button onClick={joinNow} className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white">เข้าร่วมห้อง {code}</button>}<Link href="/battle" className="block text-sm text-brand-600">← กลับ</Link></> : <p>กำลังโหลดห้อง...</p>}
    </div>);

  const board = (
    <ol className="space-y-1">{d.players.map((p, i) => (
      <li key={i} className={`flex items-center gap-2 rounded-lg px-3 py-2 ${p.me ? "bg-brand-100" : "bg-white"}`}>
        <span className="w-6 font-bold text-brand-600">{p.score !== null ? i + 1 : "•"}</span><span className="flex-1">{p.name ?? "-"}{p.me && " (คุณ)"}</span>
        {p.score !== null ? <b>{p.score}</b> : d.status === "playing" && <span className="text-xs text-slate-500">{p.answered ? "ตอบแล้ว ✓" : "..."}</span>}
      </li>))}</ol>);
  const wrap = "card mx-auto max-w-2xl space-y-4 p-6";

  if (d.status === "lobby") return (
    <div className={wrap}>
      <h1 className="text-xl font-bold">{d.quiz_title}</h1>
      <div className="flex flex-wrap items-center gap-6">
        <div><p className="text-sm text-slate-500">รหัสห้อง</p><p className="text-5xl font-black tracking-widest text-brand-600">{d.code}</p></div>
        {qr && <img src={qr} alt="QR Code เข้าห้อง" className="h-32 w-32" />}
      </div>
      <h2 className="font-bold">ผู้เล่น {d.players.length}/{d.max_players}</h2>{d.players.length ? board : <p className="text-sm text-slate-500">รอผู้เล่นเข้าห้อง...</p>}
      {d.is_host ? <button disabled={busy || d.players.length === 0} onClick={() => run("battle_start", { p_code: code })} className="rounded-full bg-brand-500 px-8 py-3 font-bold text-white disabled:opacity-50">เริ่มเกม</button> : <p className="text-sm text-slate-500">รอเจ้าของห้องเริ่มเกม...</p>}
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
    </div>);

  if (d.status === "finished") return (
    <div className={wrap}><h1 className="text-2xl font-bold">จบการแข่งขัน 🏆</h1><p className="text-slate-500">{d.quiz_title}</p>{board}<Link href="/battle" className="inline-block rounded-full bg-brand-500 px-6 py-2 font-bold text-white">กลับหน้า Live Battle</Link></div>);

  const q = d.question!;
  return (
    <div className={wrap}>
      <div className="flex justify-between text-sm"><span>ข้อ {d.index + 1}/{d.total}</span><span>ตอบแล้ว {d.answered_count}/{d.players.length}</span><span className={remaining <= 5 && !d.reveal ? "font-bold text-red-600" : ""}>⏱ {d.reveal ? "-" : Math.ceil(remaining)}s</span></div>
      <h2 className="text-xl font-bold">{q.prompt}</h2>
      <div className="grid gap-2">{q.options.map((o) => {
        const mine = d.my_answer?.option_id === o.id, ok = d.reveal && o.id === d.correct_option, bad = d.reveal && mine && !ok;
        return <button key={o.id} disabled={d.is_host || busy || !!d.my_answer || d.reveal || remaining <= 0} onClick={() => run("battle_answer", { p_code: code, p_question: q.id, p_option: o.id })}
          className={`rounded-xl border-2 p-3 text-left ${ok ? "border-green-500 bg-green-50" : bad ? "border-red-500 bg-red-50" : mine ? "border-brand-500 bg-brand-100" : "border-brand-100"}`}>{o.label}</button>; })}</div>
      {!d.is_host && d.my_answer && !d.reveal && <p className="text-sm text-slate-500">ส่งคำตอบแล้ว รอผล...</p>}
      {!d.is_host && d.reveal && <p className={`font-bold ${d.my_answer?.is_correct ? "text-green-600" : "text-red-600"}`}>{d.my_answer ? (d.my_answer.is_correct ? `ถูกต้อง +${d.my_answer.points}` : "ยังไม่ถูก") : "ไม่ได้ตอบ"}</p>}
      {d.reveal && board}
      {d.is_host && <button disabled={busy} onClick={() => run("battle_advance", { p_code: code })} className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white">{d.reveal ? (d.index + 1 >= d.total ? "จบเกม" : "ข้อถัดไป") : "เฉลยตอนนี้"}</button>}
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
    </div>);
}
