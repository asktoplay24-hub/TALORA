import { createBrowserClient } from "@supabase/ssr";
import { supabaseUrl, supabaseAnon } from "./env";
export const createClient = () => createBrowserClient(supabaseUrl, supabaseAnon);
