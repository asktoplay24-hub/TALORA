export const LEVELS: [string, string][] = [["primary", "ประถมศึกษา"], ["lower_secondary", "มัธยมต้น"], ["upper_secondary", "มัธยมปลาย"], ["general", "ความรู้ทั่วไป"]];
export const DIFFS: [string, string][] = [["easy", "ง่าย"], ["medium", "ปานกลาง"], ["hard", "ยาก"]];
export const label = (list: [string, string][], v?: string | null) => list.find(([k]) => k === v)?.[1] ?? "";
export type Subject = { id: string; slug: string; name_th: string };
export type Lesson = { id: string; title: string; body: string | null; level: string | null; difficulty: string | null; cover_url: string | null; published: boolean; subject_id: string | null; created_at: string; subjects: { name_th: string } | null };
export type News = { id: string; title: string; body: string | null; source: string | null; published: boolean; published_at: string };
export const thDate = (d: string) => new Date(d).toLocaleDateString("th-TH", { day: "numeric", month: "long", year: "numeric" });
