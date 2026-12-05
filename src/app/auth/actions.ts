"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { supabaseUrl } from "@/lib/supabase/env";

const LEVELS = ["primary", "lower_secondary", "upper_secondary", "university", "general"];

export async function signOut(): Promise<void> {
  const sb = await createClient();
  await sb.auth.signOut();
  redirect("/");
}

export async function updateProfile(formData: FormData): Promise<void> {
  const name = String(formData.get("display_name") ?? "").trim().replace(/\s+/g, " ");
  const bio = String(formData.get("bio") ?? "").trim();
  const level = String(formData.get("level") ?? "");
  if (name.length < 1 || name.length > 100) redirect("/profile?error=name");
  if (bio.length > 300) redirect("/profile?error=bio");
  if (level && !LEVELS.includes(level)) redirect("/profile?error=level");
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/auth/login");
  // upsert creates the row if it is missing; role/points are never sent from the client
  const { error } = await sb.from("profiles").upsert({ id: user.id, display_name: name, bio: bio || null, level: level || null });
  if (error) redirect(`/profile?error=save&msg=${encodeURIComponent(error.message)}`);
  revalidatePath("/profile");
  redirect("/profile?saved=1");
}

export async function setAvatarUrl(url: string): Promise<{ ok: boolean; reason?: string }> {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { ok: false, reason: "ยังไม่ได้เข้าสู่ระบบ (session หมดอายุ ลองล็อกอินใหม่)" };
  let valid = false;
  try {
    const u = new URL(url);
    valid = u.hostname === new URL(supabaseUrl).hostname && u.pathname.startsWith(`/storage/v1/object/public/avatars/${user.id}/avatar`);
  } catch { /* invalid URL */ }
  if (!valid) return { ok: false, reason: "URL รูปไม่ถูกต้อง" };
  const { error } = await sb.from("profiles").upsert({ id: user.id, avatar_url: url });
  if (error) return { ok: false, reason: error.message };
  revalidatePath("/profile");
  return { ok: true };
}
