import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  const missing = [];
  if (!supabaseUrl) missing.push("VITE_SUPABASE_URL");
  if (!supabaseAnonKey) missing.push("VITE_SUPABASE_ANON_KEY");
  
  throw new Error(
    `Missing Supabase environment variables: ${missing.join(", ")}. ` +
    `Please set these in Vercel dashboard (Settings > Environment Variables) for production, ` +
    `or in .env.local file for local development. ` +
    `Current values: VITE_SUPABASE_URL=${supabaseUrl ? "SET" : "MISSING"}, ` +
    `VITE_SUPABASE_ANON_KEY=${supabaseAnonKey ? "SET" : "MISSING"}`
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
