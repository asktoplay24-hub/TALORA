import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { signOut, updateProfile } from "@/app/auth/actions";
import AvatarUploader from "@/components/profile/AvatarUploader";

const LEVELS: [string, string][] = [["primary", "ประถมศึกษา"], ["lower_secondary", "มัธยมศึกษาตอนต้น"], ["upper_secondary", "มัธยมศึกษาตอนปลาย"], ["university", "นักศึกษา"], ["general", "บุคคลทั่วไป"]];
const ERR: Record<string, string> = { name: "ชื่อต้องยาว 1–100 ตัวอักษร", bio: "แนะนำตัวต้องไม่เกิน 300 ตัวอักษร", level: "ระดับการเรียนไม่ถูกต้อง", save: "บันทึกไม่สำเร็จ — ตรวจว่ารัน SQL migration ครบ (0001–0003) แล้ว" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; msg?: string }> }) {
  if (!isSupabaseConfigured) return <p className="p-8">ยังไม่ได้ตั้งค่า Supabase</p>;
  const sp = await searchParams;
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/auth/login");
  const { data: p } = await sb.from("profiles").select("display_name,bio,level,avatar_url,role,points,created_at").eq("id", user.id).maybeSingle();
  const name = p?.display_name ?? (user.user_metadata?.display_name as string | undefined) ?? "";
  return (
    <main className="mx-auto max-w-lg space-y-4 p-6">
      <Link href="/" className="text-sm text-brand-600">← กลับหน้าหลัก</Link>
      <section className="card space-y-5 p-6">
        <h1 className="text-2xl font-bold">ตั้งค่าโปรไฟล์</h1>
        {sp.saved && <p role="status" className="rounded-lg bg-green-100 p-2 text-sm">บันทึกแล้ว</p>}
        {sp.error && <p role="alert" className="rounded-lg bg-red-100 p-2 text-sm">{ERR[sp.error] ?? ERR.save}{sp.msg ? ` [${sp.msg}]` : ""}</p>}
        <AvatarUploader userId={user.id} initialUrl={p?.avatar_url ?? null} name={name} />
        <form action={updateProfile} className="space-y-3">
          <div><label className="text-sm font-medium" htmlFor="dn">ชื่อที่แสดง</label>
            <input id="dn" name="display_name" defaultValue={name} maxLength={100} required className="w-full rounded-lg border p-2" /></div>
          <div><label className="text-sm font-medium" htmlFor="lv">ระดับการเรียน</label>
            <select id="lv" name="level" defaultValue={p?.level ?? ""} className="w-full rounded-lg border p-2"><option value="">ไม่ระบุ</option>{LEVELS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
          <div><label className="text-sm font-medium" htmlFor="bio">แนะนำตัว (ไม่เกิน 300 ตัวอักษร)</label>
            <textarea id="bio" name="bio" defaultValue={p?.bio ?? ""} maxLength={300} rows={3} className="w-full rounded-lg border p-2" /></div>
          <button className="rounded-full bg-brand-500 px-5 py-2 font-bold text-white">บันทึกโปรไฟล์</button>
        </form>
        <dl className="grid grid-cols-2 gap-2 border-t pt-4 text-sm">
          <dt className="text-slate-500">คะแนนสะสม</dt><dd>{p?.points ?? 0}</dd>
          <dt className="text-slate-500">สถานะ</dt><dd>{p?.role === "admin" ? "ผู้ดูแลระบบ" : "สมาชิก"}</dd>
          <dt className="text-slate-500">สมัครเมื่อ</dt><dd>{p?.created_at ? new Date(p.created_at).toLocaleDateString("th-TH") : "-"}</dd>
        </dl>
        <form action={signOut}><button className="rounded-full border border-brand-500 px-5 py-2 text-brand-600">ออกจากระบบ</button></form>
      </section>
    </main>
  );
}
