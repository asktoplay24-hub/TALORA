"use client";
import { useEffect, useState } from "react";

export function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
export function InstallButton({ className = "" }: { className?: string }) {
  const [ev, setEv] = useState<InstallEvent | null>(null);
  useEffect(() => {
    const on = (e: Event) => { e.preventDefault(); setEv(e as InstallEvent); };
    const done = () => setEv(null);
    window.addEventListener("beforeinstallprompt", on); window.addEventListener("appinstalled", done);
    return () => { window.removeEventListener("beforeinstallprompt", on); window.removeEventListener("appinstalled", done); };
  }, []);
  if (!ev) return null; // hidden when already installed or when the browser can't install
  return <button onClick={async () => { await ev.prompt(); await ev.userChoice; setEv(null); }} className={`rounded-full bg-sun px-4 py-1.5 text-sm font-bold text-brand-900 ${className}`}>ติดตั้งแอป</button>;
}
