import "./globals.css";
import type { Metadata } from "next";
import { Prompt } from "next/font/google";
const prompt = Prompt({ subsets: ["thai", "latin"], weight: ["400", "500", "600", "700", "800"], style: ["normal", "italic"], display: "swap" });
export const metadata: Metadata = { title: "TALORA – Learn More, Grow More.", description: "แพลตฟอร์มการเรียนรู้ออนไลน์ที่ทำให้การเรียนรู้เป็นเรื่องสนุก" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="th"><body className={prompt.className}>{children}</body></html>;
}
