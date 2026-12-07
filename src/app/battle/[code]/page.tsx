import { notFound, redirect } from "next/navigation";
import SiteNav from "@/components/layout/SiteNav";
import BattleRoom from "@/components/battle/BattleRoom";
import { createClient } from "@/lib/supabase/server";
export default async function Room({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(code)) notFound();
  const sb = await createClient();
  if (!(await sb.auth.getUser()).data.user) redirect(`/auth/login`);
  return (<><SiteNav /><main className="p-4 sm:p-6"><BattleRoom code={code} /></main></>);
}
