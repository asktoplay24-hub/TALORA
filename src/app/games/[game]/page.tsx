import Link from "next/link";
import { notFound } from "next/navigation";
import SiteNav from "@/components/layout/SiteNav";
import MemoryGame from "@/components/games/MemoryGame";
import MatchingGame from "@/components/games/MatchingGame";
import MathGame from "@/components/games/MathGame";
import LogicGame from "@/components/games/LogicGame";
const GAMES: Record<string, { title: string; C: () => React.JSX.Element }> = {
  memory: { title: "เกมความจำ", C: MemoryGame }, matching: { title: "เกมจับคู่", C: MatchingGame },
  math: { title: "เกมคณิตศาสตร์", C: MathGame }, logic: { title: "เกมตรรกะ", C: LogicGame },
};
export default async function GamePage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params; const g = GAMES[game];
  if (!g) notFound(); const C = g.C;
  return (<><SiteNav /><main className="space-y-4 p-4 sm:p-6"><div className="mx-auto max-w-lg"><Link href="/games" className="text-sm text-brand-600">← เกมทั้งหมด</Link><h1 className="text-2xl font-bold">{g.title}</h1></div><C /></main></>);
}
