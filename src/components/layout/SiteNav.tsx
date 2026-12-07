/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import AuthButtons from "@/components/layout/AuthButtons";
import MobileMenu from "@/components/layout/MobileMenu";
import SearchBox from "@/components/layout/SearchBox";
import { NAV } from "@/lib/nav";
export default function SiteNav({ query = "" }: { query?: string }) {
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-3 gap-y-2 bg-white px-4 py-2 shadow-sm">
      <MobileMenu />
      <Link href="/"><img src="/ui/logo.png" alt="TALORA" className="h-11 w-auto" /></Link>
      <nav className="ml-2 hidden flex-1 gap-4 text-sm font-semibold lg:flex">{NAV.map(([t, h]) => <Link key={t} href={h} className="hover:text-brand-500">{t}</Link>)}</nav>
      <SearchBox variant="desktop" defaultValue={query} />
      <div className="ml-auto xl:ml-0"><AuthButtons /></div>
      <SearchBox variant="mobile" defaultValue={query} />
    </header>
  );
}
