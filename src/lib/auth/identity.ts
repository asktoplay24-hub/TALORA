// Supabase Auth requires an email-shaped identifier on a domain with real MX records.
// Set NEXT_PUBLIC_AUTH_EMAIL_DOMAIN in .env.local (see FINAL_SETUP.md). Default: gmail.com.
// WARNING: never change this algorithm or domain once members exist, or they cannot log in.
const DOMAIN = process.env.NEXT_PUBLIC_AUTH_EMAIL_DOMAIN || "gmail.com";

export function normalizeName(first: string, last: string) {
  const clean = (s: string) => s.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
  return `${clean(first)}|${clean(last)}`;
}

export async function toAuthEmail(first: string, last: string) {
  const bytes = new TextEncoder().encode(normalizeName(first, last));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hex = Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
  return `talora.${hex}@${DOMAIN}`;
}
