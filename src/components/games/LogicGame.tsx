"use client";
import { useState } from "react";
import { DiffPicker, QuizRound, ResultCard, makeOptions, rnd, type Diff, type Q } from "./common";
function seq(d: Diff): number[] {
  if (d === "easy") { const s = rnd(1, 10), k = rnd(2, 6); return Array.from({ length: 6 }, (_, i) => s + k * i); }
  if (d === "medium") {
    const t = rnd(0, 2);
    if (t === 0) { const s = rnd(1, 4), r = rnd(2, 3); return Array.from({ length: 6 }, (_, i) => s * r ** i); }
    if (t === 1) { const s = rnd(1, 10), x = rnd(1, 5), y = rnd(6, 10); const o = [s]; for (let i = 0; i < 5; i++) o.push(o[i] + (i % 2 === 0 ? x : y)); return o; }
    const s = rnd(5, 30), k = rnd(5, 15); return Array.from({ length: 6 }, (_, i) => s + k * i);
  }
  const t = rnd(0, 2);
  if (t === 0) { const o = rnd(0, 4); return Array.from({ length: 6 }, (_, i) => (i + 1 + o) ** 2); }
  if (t === 1) { const o = [rnd(1, 4), rnd(2, 6)]; for (let i = 2; i < 6; i++) o.push(o[i - 1] + o[i - 2]); return o; }
  const s = rnd(1, 10); const o = [s]; for (let i = 1; i < 6; i++) o.push(o[i - 1] + i); return o;
}
function gen(d: Diff): Q[] {
  return Array.from({ length: 8 }, () => { const s = seq(d); const ans = s[5]; return { text: `${s.slice(0, 5).join(" , ")} , ?`, options: makeOptions(ans), answer: String(ans) }; });
}
export default function LogicGame() {
  const [phase, setPhase] = useState<"pick" | "play" | "done">("pick"); const [qs, setQs] = useState<Q[]>([]); const [r, setR] = useState({ score: 0, correct: 0 });
  if (phase === "pick") return <DiffPicker title="เกมตรรกะ" desc="หาตัวเลขถัดไปของลำดับ 8 ข้อ" onPick={(d) => { setQs(gen(d)); setPhase("play"); }} />;
  if (phase === "done") return <ResultCard score={r.score} lines={[`ตอบถูก ${r.correct} จาก ${qs.length} ข้อ`]} onAgain={() => setPhase("pick")} />;
  return <QuizRound questions={qs} seconds={20} onFinish={(score, correct) => { setR({ score, correct }); setPhase("done"); }} />;
}
