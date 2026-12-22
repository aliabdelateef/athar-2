import { createClient } from "@supabase/supabase-js";

const env = import.meta.env;
const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_KEY;

if (!url || !key) {
  console.error("https://qgwekytteylkabiksret.supabase.co,sb_publishable_SK0R0fBuRFCfor39miO4JQ_wQh9LGK0");
}

export const supabase = createClient(url, key);
