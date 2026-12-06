/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import AuthButtons from "@/components/layout/AuthButtons";
import MobileMenu from "@/components/layout/MobileMenu";
import { NAV } from "@/lib/nav";
export default function SiteNav() {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 bg-white px-4 py-2 shadow-sm">
      <MobileMenu />
      <Link href="/"><img src="/ui/logo.png" alt="TALORA" className="h-11 w-auto" /></Link>
      <nav className="ml-2 hidden flex-1 gap-4 text-sm font-semibold lg:flex">{NAV.map(([t, h]) => <Link key={t} href={h} className="hover:text-brand-500">{t}</Link>)}</nav>
      <div className="ml-auto lg:ml-0"><AuthButtons /></div>
    </header>
  );
}
