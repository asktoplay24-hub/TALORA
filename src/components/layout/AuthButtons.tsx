import Link from "next/link";
import { UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signOut } from "@/app/auth/actions";

export default async function AuthButtons() {
  const guest = (
    <div className="flex items-center gap-2 text-sm font-semibold">
      <Link href="/auth/login" className="rounded-full border border-brand-500 bg-white px-4 py-2 text-brand-600 hover:bg-brand-50">เข้าสู่ระบบ</Link>
      <Link href="/auth/register" className="flex items-center gap-1 rounded-full bg-brand-500 px-4 py-2 text-white hover:bg-brand-600"><UserPlus size={15} />สมัครสมาชิก</Link>
    </div>
  );
  if (!isSupabaseConfigured) return guest;
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return guest;
  const { data: p } = await sb.from("profiles").select("display_name,role,avatar_url").eq("id", user.id).maybeSingle();
  return (
    <div className="flex items-center gap-2 text-sm">
      {p?.role === "admin" && <Link href="/admin" className="rounded-full bg-sun px-3 py-1.5 font-semibold text-brand-900">Admin</Link>}
      <Link href="/my/quizzes" className="hidden font-semibold text-brand-600 lg:inline">ชุดคำถามของฉัน</Link>
      <Link href="/profile" className="flex items-center gap-2 rounded-full bg-brand-100 py-1 pl-1 pr-4 font-semibold text-brand-600">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p?.avatar_url ? <img src={p.avatar_url} alt="" className="h-7 w-7 rounded-full object-cover" /> : <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-white">{(p?.display_name ?? "?").slice(0, 1)}</span>}
        {p?.display_name ?? "โปรไฟล์"}
      </Link>
      <form action={signOut}><button className="rounded-full border border-brand-500 px-3 py-1.5 text-brand-600">ออกจากระบบ</button></form>
    </div>
  );
}
