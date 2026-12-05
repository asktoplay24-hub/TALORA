"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { setAvatarUrl } from "@/app/auth/actions";

const OK = ["image/jpeg", "image/png", "image/webp"];

export default function AvatarUploader({ userId, initialUrl, name }: { userId: string; initialUrl: string | null; name: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!OK.includes(file.type)) return setMsg("รองรับเฉพาะไฟล์ JPG, PNG, WebP");
    if (file.size > 15 * 1024 * 1024) return setMsg("ไฟล์ต้องไม่เกิน 15MB");
    setBusy(true); setMsg("");
    const sb = createClient();
    const path = `${userId}/avatar`;
    const { error } = await sb.storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type, cacheControl: "60" });
    if (error) { setBusy(false); return setMsg(`อัปโหลดไม่สำเร็จ: ${error.message}`); }
    const publicUrl = `${sb.storage.from("avatars").getPublicUrl(path).data.publicUrl}?v=${Date.now()}`;
    const res = await setAvatarUrl(publicUrl);
    setBusy(false);
    if (!res.ok) return setMsg(`บันทึกรูปไม่สำเร็จ: ${res.reason ?? "ไม่ทราบสาเหตุ"}`);
    setUrl(publicUrl); setMsg("เปลี่ยนรูปแล้ว");
  }

  return (
    <div className="flex items-center gap-4">
      {url
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={url} alt="รูปโปรไฟล์" className="h-20 w-20 rounded-full object-cover ring-4 ring-brand-100" />
        : <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-100 text-3xl font-bold text-brand-600">{name.slice(0, 1) || "?"}</div>}
      <div>
        <label className="cursor-pointer rounded-full border border-brand-500 px-4 py-1.5 text-sm text-brand-600">
          {busy ? "กำลังอัปโหลด..." : "เปลี่ยนรูปโปรไฟล์"}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} disabled={busy} className="hidden" />
        </label>
        <p className="mt-1 text-xs text-slate-500">JPG / PNG / WebP ไม่เกิน 15MB</p>
        {msg && <p role="status" className="text-xs text-brand-600">{msg}</p>}
      </div>
    </div>
  );
}
