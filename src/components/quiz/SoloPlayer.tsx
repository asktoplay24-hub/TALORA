"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { startAttempt, submitAnswer, finishAttempt, type AnswerResult } from "@/app/quiz/actions";

type Opt = { id: string; label: string };
type Q = { id: string; prompt: string; points: number; seconds: number; options: Opt[] };

export default function SoloPlayer({ quizId, title, questions, loggedIn }: { quizId: string; title: string; questions: Q[]; loggedIn: boolean }) {
  const [phase, setPhase] = useState<"intro" | "play" | "done">("intro");
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [res, setRes] = useState<AnswerResult | null>(null);
  const [left, setLeft] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attempt, setAttempt] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const sent = useRef(false);
  const q = questions[i];

  async function begin() {
    setBusy(true); setErr("");
    const r = await startAttempt(quizId);
    setBusy(false);
    if (r.error) return setErr(r.error);
    setAttempt(r.attemptId); setI(0); setScore(0); setCorrect(0); setPicked(null); setRes(null);
    setLeft(questions[0].seconds); sent.current = false; setPhase("play");
  }
  async function choose(optId: string | null) {
    if (sent.current) return;
    sent.current = true; setPicked(optId); setBusy(true); setErr("");
    const r = await submitAnswer(q.id, optId, attempt);
    setBusy(false);
    if ("error" in r) { setErr(r.error); sent.current = false; setPicked(null); return; }
    setRes(r.result);
    if (r.result.is_correct) { setScore((s) => s + r.result.points); setCorrect((c) => c + 1); }
  }
  async function next() {
    if (i + 1 >= questions.length) {
      if (attempt) { const f = await finishAttempt(attempt); if (!("error" in f)) { setScore(f.score); setCorrect(f.correct_count); } }
      return setPhase("done");
    }
    setI(i + 1); setPicked(null); setRes(null); setLeft(questions[i + 1].seconds); sent.current = false;
  }
  useEffect(() => {
    if (phase !== "play" || res || busy) return;
    if (left <= 0) { void choose(null); return; }
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, res, busy, left]);

  const box = "card mx-auto max-w-2xl space-y-4 p-6";
  if (phase === "intro") return (
    <div className={box}>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="text-slate-600">{questions.length} ข้อ · ตอบให้ทันเวลาในแต่ละข้อ</p>
      {!loggedIn && <p className="rounded-lg bg-amber-100 p-2 text-sm">คุณยังไม่ได้เข้าสู่ระบบ เล่นได้ แต่คะแนนและประวัติจะไม่ถูกบันทึก <Link href="/auth/login" className="underline">เข้าสู่ระบบ</Link></p>}
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
      <button onClick={begin} disabled={busy} className="rounded-full bg-brand-500 px-8 py-3 font-bold text-white disabled:opacity-60">เริ่มเล่น</button>
    </div>
  );
  if (phase === "done") return (
    <div className={`${box} text-center`}>
      <h1 className="text-2xl font-bold">จบการแข่งขัน 🎉</h1>
      <p className="text-5xl font-black text-brand-600">{score}</p><p className="text-slate-500">คะแนน</p>
      <p>ตอบถูก {correct} · ตอบผิด {questions.length - correct} จาก {questions.length} ข้อ</p>
      {loggedIn ? <p className="text-sm text-slate-500">บันทึกผลลงประวัติของคุณแล้ว</p> : <p className="text-sm text-slate-500">เข้าสู่ระบบเพื่อบันทึกคะแนนและสะสมแต้ม</p>}
      <div className="flex justify-center gap-3"><button onClick={begin} className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white">เล่นอีกครั้ง</button><Link href="/quiz" className="rounded-full border border-brand-500 px-6 py-2 text-brand-600">เลือกชุดอื่น</Link></div>
    </div>
  );
  return (
    <div className={box}>
      <div className="flex items-center justify-between text-sm"><span>ข้อ {i + 1}/{questions.length}</span><span className="font-bold text-brand-600">คะแนน {score}</span><span className={left <= 5 && !res ? "font-bold text-red-600" : ""}>⏱ {res ? "-" : left}s</span></div>
      <div className="h-2 overflow-hidden rounded-full bg-brand-100"><div className="h-full bg-brand-500 transition-all" style={{ width: `${((i + (res ? 1 : 0)) / questions.length) * 100}%` }} /></div>
      <h2 className="text-xl font-bold">{q.prompt}</h2>
      <div className="grid gap-2">
        {q.options.map((o) => {
          const isCorrect = res && o.id === res.correct_option, isWrong = res && o.id === picked && !res.is_correct;
          return <button key={o.id} disabled={!!res || busy} onClick={() => choose(o.id)} className={`rounded-xl border-2 p-3 text-left transition ${isCorrect ? "border-green-500 bg-green-50" : isWrong ? "border-red-500 bg-red-50" : "border-brand-100 hover:border-brand-500"}`}>{o.label}</button>;
        })}
      </div>
      {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
      {res && <div className="space-y-2"><p className={`font-bold ${res.is_correct ? "text-green-600" : "text-red-600"}`}>{res.is_correct ? `ถูกต้อง! +${res.points}` : picked ? "ยังไม่ถูก" : "หมดเวลา"}</p>{res.explanation && <p className="rounded-lg bg-brand-50 p-3 text-sm">{res.explanation}</p>}<button onClick={next} className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white">{i + 1 >= questions.length ? "ดูผลคะแนน" : "ข้อถัดไป"}</button></div>}
    </div>
  );
}
