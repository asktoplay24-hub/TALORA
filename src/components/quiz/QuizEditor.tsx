"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { saveQuiz, type QuizInput } from "@/app/my/actions";
import type { Subject } from "@/lib/options";

type Q = QuizInput["questions"][number];
const blankQ = (): Q => ({ prompt: "", points: 100, seconds: 20, explanation: "", options: [1, 2, 3, 4].map((n) => ({ label: "", is_correct: n === 1 })) });
const inp = "w-full rounded-lg border p-2";

export default function QuizEditor({ initial, subjects }: { initial: QuizInput; subjects: Subject[] }) {
  const router = useRouter();
  const [d, setD] = useState<QuizInput>(initial.questions.length ? initial : { ...initial, questions: [blankQ()] });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const setQ = (i: number, patch: Partial<Q>) => setD((s) => ({ ...s, questions: s.questions.map((q, k) => (k === i ? { ...q, ...patch } : q)) }));
  const move = (i: number, dir: -1 | 1) => setD((s) => { const a = [...s.questions]; const j = i + dir; if (j < 0 || j >= a.length) return s; [a[i], a[j]] = [a[j], a[i]]; return { ...s, questions: a }; });

  async function submit(status: "draft" | "published") {
    setBusy(true); setErr("");
    const r = await saveQuiz({ ...d, status });
    setBusy(false);
    if (!r.ok) return setErr(r.error ?? "บันทึกไม่สำเร็จ");
    router.push("/my/quizzes?saved=1"); router.refresh();
  }
  return (
    <div className="space-y-4">
      <section className="card space-y-3 p-5">
        <label className="block text-sm font-medium">ชื่อชุดคำถาม<input value={d.title} maxLength={200} onChange={(e) => setD({ ...d, title: e.target.value })} className={inp} /></label>
        <label className="block text-sm font-medium">คำอธิบาย<textarea value={d.description} rows={2} maxLength={1000} onChange={(e) => setD({ ...d, description: e.target.value })} className={inp} /></label>
        <label className="block text-sm font-medium">วิชา<select value={d.subject_id} onChange={(e) => setD({ ...d, subject_id: e.target.value })} className={inp}><option value="">ไม่ระบุ</option>{subjects.map((s) => <option key={s.id} value={s.id}>{s.name_th}</option>)}</select></label>
      </section>
      {d.questions.map((q, i) => (
        <section key={i} className="card space-y-3 p-5">
          <div className="flex items-center justify-between"><b>ข้อที่ {i + 1}</b><div className="flex gap-1 text-xs"><button type="button" onClick={() => move(i, -1)} className="rounded border px-2 py-1">↑</button><button type="button" onClick={() => move(i, 1)} className="rounded border px-2 py-1">↓</button><button type="button" onClick={() => setD({ ...d, questions: d.questions.filter((_, k) => k !== i) })} className="rounded border border-red-400 px-2 py-1 text-red-600">ลบข้อ</button></div></div>
          <textarea value={q.prompt} rows={2} maxLength={500} placeholder="คำถาม" onChange={(e) => setQ(i, { prompt: e.target.value })} className={inp} />
          <div className="space-y-2">{q.options.map((o, k) => (
            <div key={k} className="flex items-center gap-2">
              <input type="radio" name={`c${i}`} checked={o.is_correct} onChange={() => setQ(i, { options: q.options.map((x, m) => ({ ...x, is_correct: m === k })) })} aria-label="คำตอบที่ถูก" />
              <input value={o.label} maxLength={200} placeholder={`ตัวเลือก ${k + 1}`} onChange={(e) => setQ(i, { options: q.options.map((x, m) => (m === k ? { ...x, label: e.target.value } : x)) })} className={inp} />
              {q.options.length > 2 && <button type="button" onClick={() => { const rest = q.options.filter((_, m) => m !== k); if (!rest.some((x) => x.is_correct)) rest[0].is_correct = true; setQ(i, { options: rest }); }} className="text-red-600">✕</button>}
            </div>))}
            {q.options.length < 6 && <button type="button" onClick={() => setQ(i, { options: [...q.options, { label: "", is_correct: false }] })} className="text-sm text-brand-600">+ เพิ่มตัวเลือก</button>}
            <p className="text-xs text-slate-500">เลือกวงกลมหน้าตัวเลือกที่เป็นคำตอบที่ถูกต้อง</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">คะแนน (1–1000)<input type="number" min={1} max={1000} value={q.points} onChange={(e) => setQ(i, { points: Number(e.target.value) })} className={inp} /></label>
            <label className="text-sm font-medium">เวลา วินาที (5–120)<input type="number" min={5} max={120} value={q.seconds} onChange={(e) => setQ(i, { seconds: Number(e.target.value) })} className={inp} /></label>
          </div>
          <textarea value={q.explanation} rows={2} maxLength={1000} placeholder="คำอธิบายเฉลย (ไม่บังคับ)" onChange={(e) => setQ(i, { explanation: e.target.value })} className={inp} />
        </section>))}
      {d.questions.length < 50 && <button type="button" onClick={() => setD({ ...d, questions: [...d.questions, blankQ()] })} className="rounded-full border border-brand-500 px-5 py-2 text-brand-600">+ เพิ่มคำถาม</button>}
      {err && <p role="alert" className="rounded-lg bg-red-100 p-2 text-sm">{err}</p>}
      <div className="flex gap-3"><button disabled={busy} onClick={() => submit("draft")} className="rounded-full border border-brand-500 px-6 py-2 font-bold text-brand-600 disabled:opacity-60">บันทึกฉบับร่าง</button><button disabled={busy} onClick={() => submit("published")} className="rounded-full bg-brand-500 px-6 py-2 font-bold text-white disabled:opacity-60">เผยแพร่</button></div>
    </div>
  );
}
