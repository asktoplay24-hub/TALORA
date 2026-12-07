import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TALORA – Learn More, Grow More.", short_name: "TALORA",
    description: "แพลตฟอร์มการเรียนรู้ออนไลน์ บทเรียน วิดีโอ เกมฝึกสมอง และ Quiz Battle",
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait", lang: "th",
    background_color: "#f5f3ff", theme_color: "#7c3aed",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
