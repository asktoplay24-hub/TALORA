import Link from "next/link";
import { Menu } from "lucide-react";
import { NAV } from "@/lib/nav";
import { InstallButton } from "@/components/pwa/Pwa";
export default function MobileMenu() {
  return (
    <details className="relative lg:hidden">
      <summary aria-label="เมนู" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-lg border border-brand-100"><Menu size={20} /></summary>
      <nav className="absolute left-0 top-12 z-40 w-56 rounded-xl bg-white p-2 shadow-soft">{NAV.map(([t, h]) => <Link key={t} href={h} className="block rounded-lg px-3 py-2 font-semibold hover:bg-brand-50">{t}</Link>)}<InstallButton className="mt-1 w-full" /></nav>
    </details>
  );
}
