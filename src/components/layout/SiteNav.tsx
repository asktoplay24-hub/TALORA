/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import AuthButtons from "@/components/layout/AuthButtons";
export default function SiteNav() {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-4 bg-white px-4 py-2 shadow-sm">
      <Link href="/"><img src="/ui/logo.png" alt="TALORA" className="h-11 w-auto" /></Link>
      <nav className="flex flex-1 gap-4 text-sm font-semibold"><Link href="/">หน้าหลัก</Link><Link href="/lessons">บทเรียน</Link><Link href="/videos">วิดีโอ</Link><Link href="/games">เกม</Link><Link href="/quiz">Quiz Battle</Link><Link href="/news">ข่าวสาร</Link></nav>
      <AuthButtons />
    </header>
  );
}
