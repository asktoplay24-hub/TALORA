"use client";
import { useRef, useState } from "react";
import { DiffPicker, ResultCard, shuffle, useClock, type Diff } from "./common";
const EMOJI = ["🐶", "🐱", "🦊", "🐼", "🐸", "🦁", "🐵", "🐰", "🐯", "🐨", "🐷", "🐙"];
type Card = { e: string; open: boolean; done: boolean };
export default function MemoryGame() {
  const [phase, setPhase] = useState<"pick" | "play" | "done">("pick");
  const [cards, setCards] = useState<Card[]>([]); const [pairs, setPairs] = useState(6); const [moves, setMoves] = useState(0);
  const first = useRef<number | null>(null); const lock = useRef(false);
  const [secs, reset] = useClock(phase === "play");
  function start(d: Diff) {
    const n = { easy: 6, medium: 8, hard: 12 }[d];
    setCards(shuffle([...EMOJI.slice(0, n), ...EMOJI.slice(0, n)]).map((e) => ({ e, open: false, done: false })));
    setPairs(n); setMoves(0); reset(); first.current = null; lock.current = false; setPhase("play");
  }
  function flip(i: number) {
    if (lock.current || cards[i].open || cards[i].done) return;
    const next = cards.map((c, k) => (k === i ? { ...c, open: true } : c)); setCards(next);
    if (first.current === null) { first.current = i; return; }
    const f = first.current; first.current = null; setMoves((m) => m + 1);
    if (next[f].e === next[i].e) {
      const done = next.map((c, k) => (k === f || k === i ? { ...c, done: true } : c)); setCards(done);
      if (done.every((c) => c.done)) setPhase("done");
    } else { lock.current = true; setTimeout(() => { setCards((cs) => cs.map((c, k) => (k === f || k === i ? { ...c, open: false } : c))); lock.current = false; }, 700); }
  }
  if (phase === "pick") return <DiffPicker title="เกมความจำ" desc="เปิดการ์ดทีละคู่ แล้วจำตำแหน่งให้ได้ครบทุกคู่" onPick={start} />;
  if (phase === "done") return <ResultCard score={Math.max(0, pairs * 150 - moves * 10 - secs * 2)} lines={[`จับคู่ครบ ${pairs} คู่ ใน ${moves} ครั้ง`, `เวลา ${secs} วินาที`]} onAgain={() => setPhase("pick")} />;
  return (
    <div className="mx-auto max-w-lg space-y-3">
      <div className="flex justify-between text-sm"><span>ครั้งที่เปิด {moves}</span><span>⏱ {secs}s</span></div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${pairs === 12 ? 6 : 4}, minmax(0, 1fr))` }}>
        {cards.map((c, i) => <button key={i} onClick={() => flip(i)} aria-label="การ์ด" className={`aspect-square rounded-xl text-3xl shadow-soft transition ${c.open || c.done ? "bg-white" : "bg-brand-500"} ${c.done ? "opacity-50" : ""}`}>{c.open || c.done ? c.e : ""}</button>)}
      </div>
    </div>
  );
}
