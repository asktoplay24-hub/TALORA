import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Prompt } from "next/font/google";
import { RegisterSW } from "@/components/pwa/Pwa";
const prompt = Prompt({ subsets: ["thai", "latin"], weight: ["400", "500", "600", "700", "800"], style: ["normal", "italic"], display: "swap" });
export const metadata: Metadata = {
  title: "TALORA – Learn More, Grow More.", description: "แพลตฟอร์มการเรียนรู้ออนไลน์ที่ทำให้การเรียนรู้เป็นเรื่องสนุก",
  applicationName: "TALORA", appleWebApp: { capable: true, title: "TALORA", statusBarStyle: "default" },
};
export const viewport: Viewport = { themeColor: "#7c3aed", width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="th"><body className={prompt.className}>{children}<RegisterSW /></body></html>;
}
