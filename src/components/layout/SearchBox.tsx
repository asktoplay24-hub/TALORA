import { Search } from "lucide-react";
// desktop: shown from xl up inside the header. mobile: full-width row under the header on smaller screens.
export default function SearchBox({ variant, defaultValue = "" }: { variant: "desktop" | "mobile"; defaultValue?: string }) {
  const base = "items-center rounded-full border border-brand-100 bg-white px-4";
  const form = variant === "desktop" ? `ml-auto hidden xl:flex ${base}` : `order-last flex w-full xl:hidden ${base}`;
  return (
    <form action="/search" role="search" className={form}>
      <input name="q" defaultValue={defaultValue} maxLength={100} placeholder="ค้นหาทั้งเว็บไซต์..." aria-label="ค้นหา" className={`min-w-0 bg-transparent py-2 text-sm outline-none ${variant === "desktop" ? "w-40 2xl:w-56" : "flex-1"}`} />
      <button aria-label="ค้นหา" className="text-slate-500 hover:text-brand-600"><Search size={18} /></button>
    </form>
  );
}
