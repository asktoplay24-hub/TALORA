import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) return <p className="p-8">ยังไม่ได้ตั้งค่า Supabase</p>;
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/auth/login");
  const { data: p } = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (p?.role !== "admin") redirect("/"); // role verified server-side from DB
  return (
    <div>
      <nav className="flex gap-4 bg-brand-900 px-6 py-3 text-sm font-semibold text-white"><Link href="/admin">Dashboard</Link><Link href="/admin/lessons">บทเรียน</Link><Link href="/admin/news">ข่าวสาร</Link><Link href="/admin/videos">วิดีโอ</Link><Link href="/admin/members">สมาชิก</Link><Link href="/admin/quizzes">ชุดคำถาม</Link><Link href="/admin/battles">Live Battle</Link><Link href="/" className="ml-auto">← เว็บไซต์</Link></nav>
      <div className="mx-auto max-w-5xl p-6">{children}</div>
    </div>
  );
}
