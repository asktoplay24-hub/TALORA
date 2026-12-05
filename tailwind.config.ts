import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { brand: { 50: "#f5f3ff", 100: "#ede9fe", 500: "#7c3aed", 600: "#6d28d9", 900: "#1e1b4b" }, sun: "#fbbf24" }, boxShadow: { soft: "0 8px 24px rgba(99,102,241,.12)" } } },
  plugins: [],
} satisfies Config;
