"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function BattleHub({ quizzes, initialCode }: { quizzes: { id: string; title: string }[]; initialCode: string }) {
  const router = useRouter(); const [sb] = useState(() => createClient());
  const [quiz, setQuiz] = useState(quizzes[0]?.id ?? ""); const [max, setMax] = useState(20);
  const [code, setCode] = useState(initialCode); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  async function create() {
    setBusy(true); setErr("");
    const { data, error } = await sb.rpc("battle_create", { p_quiz: quiz, p_max: max });
    setBusy(false); if (error) return setErr(error.message); router.push(`/battle/${data as string}`);
  }
  async function join() {
    setBusy(true); setErr("");
    const { data, error } = await sb.rpc("battle_join", { p_code: code });
    setBusy(false); if (error) return setErr(error.message); router.push(`/battle/${data as string}`);
  }
  const inp = "w-full rounded-lg border p-2";
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-bold">เข้าร่วมห้อง</h2>
        <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} placeholder="รหัสห้อง 6 ตัว" className={`${inp} text-center text-2xl font-bold tracking-widest`} />
        <button onClick={join} disabled={busy || code.length !== 6} className="w-full rounded-full bg-brand-500 py-2 font-bold text-white disabled:opacity-50">เข้าร่วม</button>
      </section>
      <section className="card space-y-3 p-5">
        <h2 className="text-lg font-bold">สร้างห้องแข่งขัน</h2>
        {quizzes.length === 0 ? <p className="text-sm text-slate-500">ยังไม่มีชุดคำถามที่เผยแพร่ — สร้างได้ที่ ชุดคำถามของฉัน</p> : <>
          <label className="block text-sm font-medium">ชุดคำถาม<select value={quiz} onChange={(e) => setQuiz(e.target.value)} className={inp}>{quizzes.map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}</select></label>
          <label className="block text-sm font-medium">จำนวนผู้เล่นสูงสุด (2–100)<input type="number" min={2} max={100} value={max} onChange={(e) => setMax(Number(e.target.value))} className={inp} /></label>
          <button onClick={create} disabled={busy || !quiz} className="w-full rounded-full bg-sun py-2 font-bold text-brand-900 disabled:opacity-50">สร้างห้อง</button></>}
      </section>
      {err && <p role="alert" className="rounded-lg bg-red-100 p-2 text-sm md:col-span-2">{err}</p>}
    </div>
  );
}
