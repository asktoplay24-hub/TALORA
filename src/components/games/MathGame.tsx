"use client";
import { useState } from "react";
import { DiffPicker, QuizRound, ResultCard, makeOptions, rnd, type Diff, type Q } from "./common";
function gen(d: Diff): Q[] {
  return Array.from({ length: 10 }, () => {
    let a: number, b: number, sym: string, ans: number;
    if (d === "easy") { a = rnd(1, 20); b = rnd(1, 20); if (Math.random() < 0.5) { sym = "+"; ans = a + b; } else { if (a < b) [a, b] = [b, a]; sym = "−"; ans = a - b; } }
    else if (d === "medium") { const t = rnd(0, 2); a = rnd(2, 12); b = rnd(2, 12); if (t === 0) { sym = "×"; ans = a * b; } else if (t === 1) { a = rnd(10, 60); b = rnd(10, 60); sym = "+"; ans = a + b; } else { a = rnd(30, 99); b = rnd(10, a); sym = "−"; ans = a - b; } }
    else { const t = rnd(0, 2); if (t === 0) { a = rnd(6, 15); b = rnd(6, 15); sym = "×"; ans = a * b; } else if (t === 1) { a = rnd(50, 300); b = rnd(50, 300); sym = "+"; ans = a + b; } else { a = rnd(100, 400); b = rnd(20, a); sym = "−"; ans = a - b; } }
    return { text: `${a} ${sym} ${b} = ?`, options: makeOptions(ans), answer: String(ans) };
  });
}
export default function MathGame() {
  const [phase, setPhase] = useState<"pick" | "play" | "done">("pick"); const [qs, setQs] = useState<Q[]>([]); const [r, setR] = useState({ score: 0, correct: 0 }); const [secs, setSecs] = useState(10);
  if (phase === "pick") return <DiffPicker title="เกมคณิตศาสตร์" desc="ตอบโจทย์ 10 ข้อ ตอบเร็วได้โบนัสคะแนน" onPick={(d) => { setQs(gen(d)); setSecs({ easy: 12, medium: 10, hard: 10 }[d]); setPhase("play"); }} />;
  if (phase === "done") return <ResultCard score={r.score} lines={[`ตอบถูก ${r.correct} จาก ${qs.length} ข้อ`]} onAgain={() => setPhase("pick")} />;
  return <QuizRound questions={qs} seconds={secs} onFinish={(score, correct) => { setR({ score, correct }); setPhase("done"); }} />;
}
