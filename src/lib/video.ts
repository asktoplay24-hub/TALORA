export type Embed = { kind: "youtube"; id: string } | { kind: "file"; src: string };
// Accepts https YouTube links or direct .mp4/.webm files (e.g. Supabase Storage public URLs).
export function videoEmbed(url: string): Embed | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    let id: string | null | undefined = null;
    if (u.hostname === "youtu.be") id = u.pathname.slice(1);
    else if (u.hostname === "youtube.com" || u.hostname.endsWith(".youtube.com")) id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:embed|shorts)\/([\w-]{11})/)?.[1];
    if (id && /^[\w-]{11}$/.test(id)) return { kind: "youtube", id };
    if (/\.(mp4|webm)$/i.test(u.pathname)) return { kind: "file", src: url };
  } catch { /* invalid URL */ }
  return null;
}
