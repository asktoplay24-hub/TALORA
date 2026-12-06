"use client";
import { useState } from "react";
import { DiffPicker, ResultCard, shuffle, useClock, type Diff } from "./common";
const WORDS: [string, string][] = [["Apple", "แอปเปิล"], ["Dog", "สุนัข"], ["Book", "หนังสือ"], ["Water", "น้ำ"], ["Sun", "ดวงอาทิตย์"], ["Moon", "ดวงจันทร์"], ["Tree", "ต้นไม้"], ["House", "บ้าน"], ["Cat", "แมว"], ["Fish", "ปลา"], ["Car", "รถยนต์"], ["Flower", "ดอกไม้"], ["School", "โรงเรียน"], ["Friend", "เพื่อน"], ["Milk", "นม"], ["Bird", "นก"]];
export default function MatchingGame() {
  const [phase, setPhase] = useState<"pick" | "play" | "done">("pick");
  const [pairs, setPairs] = useState<[string, string][]>([]); const [left, setLeft] = useState<number[]>([]); const [right, setRight] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]); const [sel, setSel] = useState<number | null>(null); const [bad, setBad] = useState<number | null>(null); const [mistakes, setMistakes] = useState(0);
  const [secs, reset] = useClock(phase === "play");
  function start(d: Diff) {
    const n = { easy: 4, medium: 6, hard: 8 }[d]; const p = shuffle(WORDS).slice(0, n); const idx = p.map((_, i) => i);
    setPairs(p); setLeft(shuffle(idx)); setRight(shuffle(idx)); setMatched([]); setSel(null); setMistakes(0); reset(); setPhase("play");
  }
  function pickRight(i: number) {
    if (sel === null || matched.includes(i)) return;
    if (sel === i) { const m = [...matched, i]; setMatched(m); setSel(null); if (m.length === pairs.length) setPhase("done"); }
    else { setMistakes((x) => x + 1); setBad(i); setTimeout(() => setBad(null), 500); }
  }
  if (phase === "pick") return <DiffPicker title="เกมจับคู่คำศัพท์" desc="เลือกคำภาษาอังกฤษทางซ้าย แล้วเลือกความหมายภาษาไทยทางขวา" onPick={start} />;
  if (phase === "done") return <ResultCard score={Math.max(0, pairs.length * 150 - mistakes * 50 - secs * 2)} lines={[`จับคู่ถูก ${pairs.length} คู่ ผิด ${mistakes} ครั้ง`, `เวลา ${secs} วินาที`]} onAgain={() => setPhase("pick")} />;
  const b = "w-full rounded-xl border-2 p-3 font-bold transition";
  return (
    <div className="mx-auto max-w-md space-y-3">
      <div className="flex justify-between text-sm"><span>จับคู่แล้ว {matched.length}/{pairs.length}</span><span>⏱ {secs}s</span></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">{left.map((i) => <button key={i} disabled={matched.includes(i)} onClick={() => setSel(i)} className={`${b} ${matched.includes(i) ? "border-green-400 bg-green-50 opacity-60" : sel === i ? "border-brand-500 bg-brand-100" : "border-brand-100 bg-white"}`}>{pairs[i][0]}</button>)}</div>
        <div className="space-y-2">{right.map((i) => <button key={i} disabled={matched.includes(i)} onClick={() => pickRight(i)} className={`${b} ${matched.includes(i) ? "border-green-400 bg-green-50 opacity-60" : bad === i ? "border-red-500 bg-red-50" : "border-brand-100 bg-white"}`}>{pairs[i][1]}</button>)}</div>
      </div>
    </div>
  );
}
