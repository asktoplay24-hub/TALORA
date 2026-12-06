"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type Diff = "easy" | "medium" | "hard";
export type Q = { text: string; options: string[]; answer: string };
export const shuffle = <T,>(a: T[]): T[] => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const rnd = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
export function makeOptions(ans: number): string[] {
  const s = new Set<number>([ans]); let spread = Math.max(5, Math.abs(Math.round(ans / 4)));
  while (s.size < 4) s.add(ans + rnd(-spread, spread) || ans + 1 + s.size);
  return shuffle([...s].map(String));
}
export function useClock(running: boolean): [number, () => void] {
  const [s, setS] = useState(0);
  useEffect(() => { if (!running) return; const t = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(t); }, [running]);
  return [s, () => setS(0)];
}
export function DiffPicker({ title, desc, onPick }: { title: string; desc: string; onPick: (d: Diff) => void }) {
  const opts: [Diff, string][] = [["easy", "ง่าย"], ["medium", "ปานกลาง"], ["hard", "ยาก"]];
  return (
    <div className="card mx-auto max-w-md space-y-4 p-6 text-center">
      <h2 className="text-2xl font-bold">{title}</h2><p className="text-slate-600">{desc}</p>
      <div className="grid gap-2">{opts.map(([d, t]) => <button key={d} onClick={() => onPick(d)} className="rounded-full bg-brand-500 py-3 font-bold text-white hover:bg-brand-600">{t}</button>)}</div>
    </div>
  );
}
export function ResultCard({ score, lines, onAgain }: { score: number; lines: string[]; onAgain: () => void }) {
  return (
    <div className="card mx-auto max-w-md space-y-3 p-6 text-center">
      <h2 className="text-2xl font-bold">จบเกม 🎉</h2>
      <p className="text-5xl font-black text-brand-600">{score}</p><p className="text-slate-500">คะแนน</p>
      {lines.map((l) => <p key={l}>{l}</p>)}
      <div className="flex justify-center gap-3"><button onClick={onAgain} className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white">เล่นใหม่</button><Link href="/games" className="rounded-full border border-brand-500 px-6 py-2 text-brand-600">เกมอื่น</Link></div>
    </div>
  );
}
export function QuizRound({ questions, seconds, onFinish }: { questions: Q[]; seconds: number; onFinish: (score: number, correct: number) => void }) {
  const [i, setI] = useState(0); const [left, setLeft] = useState(seconds);
  const [picked, setPicked] = useState<string | null | undefined>(undefined);
  const [score, setScore] = useState(0); const tally = useRef({ score: 0, correct: 0 });
  const q = questions[i]; const answered = picked !== undefined;
  function pick(v: string | null) {
    if (answered) return; setPicked(v);
    if (v === q.answer) { const g = 100 + left * 5; tally.current.score += g; tally.current.correct += 1; setScore(tally.current.score); }
  }
  /* eslint-disable react-hooks/exhaustive-deps */
  useEffect(() => { if (answered) return; if (left <= 0) { pick(null); return; } const t = setTimeout(() => setLeft((l) => l - 1), 1000); return () => clearTimeout(t); }, [answered, left]);
  useEffect(() => {
    if (!answered) return;
    const t = setTimeout(() => { if (i + 1 >= questions.length) onFinish(tally.current.score, tally.current.correct); else { setI(i + 1); setPicked(undefined); setLeft(seconds); } }, 900);
    return () => clearTimeout(t);
  }, [answered]);
  /* eslint-enable react-hooks/exhaustive-deps */
  return (
    <div className="card mx-auto max-w-md space-y-4 p-6">
      <div className="flex justify-between text-sm"><span>ข้อ {i + 1}/{questions.length}</span><span className="font-bold text-brand-600">คะแนน {score}</span><span className={left <= 3 && !answered ? "font-bold text-red-600" : ""}>⏱ {left}s</span></div>
      <h2 className="text-center text-2xl font-extrabold">{q.text}</h2>
      <div className="grid grid-cols-2 gap-2">{q.options.map((o) => (
        <button key={o} disabled={answered} onClick={() => pick(o)} className={`rounded-xl border-2 p-3 text-lg font-bold ${answered && o === q.answer ? "border-green-500 bg-green-50" : answered && o === picked ? "border-red-500 bg-red-50" : "border-brand-100 hover:border-brand-500"}`}>{o}</button>))}</div>
    </div>
  );
}
