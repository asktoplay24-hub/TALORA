"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { toAuthEmail } from "@/lib/auth/identity";

export default function AuthForm({ initialMode }: { initialMode: "in" | "up" }) {
  const [mode, setMode] = useState<"in" | "up">(initialMode);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isSupabaseConfigured) return setMsg("ยังไม่ได้ตั้งค่า Supabase (ดู FINAL_SETUP.md)");
    const f = new FormData(e.currentTarget);
    const first = String(f.get("first")).trim(), last = String(f.get("last")).trim(), password = String(f.get("password"));
    if (!first || !last) return setMsg("กรุณากรอกชื่อและนามสกุล");
    setBusy(true); setMsg("");
    const email = await toAuthEmail(first, last);
    const sb = createClient();
    if (mode === "in") {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      setBusy(false);
      return error ? setMsg("ชื่อ-นามสกุล หรือรหัสผ่านไม่ถูกต้อง") : void (window.location.href = "/");
    }
    const { data, error } = await sb.auth.signUp({ email, password, options: { data: { display_name: `${first} ${last}` } } });
    setBusy(false);
    if (error) return setMsg(error.message.toLowerCase().includes("already") ? "ชื่อ-นามสกุลนี้ถูกใช้แล้ว" : error.message);
    if (data.user && data.user.identities?.length === 0) return setMsg("ชื่อ-นามสกุลนี้ถูกใช้แล้ว");
    if (data.session) window.location.href = "/";
    else setMsg("สมัครสำเร็จ — โปรดปิด Confirm email ใน Supabase (FINAL_SETUP.md ข้อ 3.5) แล้วเข้าสู่ระบบ");
  }
  return (
    <form onSubmit={submit} className="card mx-auto mt-20 max-w-sm space-y-3 p-6">
      <h1 className="text-xl font-bold">{mode === "in" ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}</h1>
      <input name="first" required maxLength={50} placeholder="ชื่อ" autoComplete="given-name" className="w-full rounded-lg border p-2" />
      <input name="last" required maxLength={50} placeholder="นามสกุล" autoComplete="family-name" className="w-full rounded-lg border p-2" />
      <input name="password" type="password" required minLength={8} placeholder="รหัสผ่าน (8 ตัวขึ้นไป)" autoComplete={mode === "in" ? "current-password" : "new-password"} className="w-full rounded-lg border p-2" />
      <button disabled={busy} className="w-full rounded-full bg-brand-500 py-2 font-bold text-white disabled:opacity-60">{mode === "in" ? "เข้าสู่ระบบ" : "สมัครสมาชิก"}</button>
      <button type="button" onClick={() => { setMode(mode === "in" ? "up" : "in"); setMsg(""); }} className="w-full text-sm text-brand-600 underline">{mode === "in" ? "ยังไม่มีบัญชี? สมัครสมาชิก" : "มีบัญชีแล้ว? เข้าสู่ระบบ"}</button>
      <a href="/" className="block text-center text-sm text-slate-500">← กลับหน้าหลัก</a>
      {msg && <p role="alert" className="text-sm text-red-600">{msg}</p>}
    </form>
  );
}
