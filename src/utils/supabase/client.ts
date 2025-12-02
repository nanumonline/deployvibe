import { createClient } from "@supabase/supabase-js";

<<<<<<< HEAD
const supabaseUrl = "https://nluumqqqizgwolbybfyh.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sdXVtcXFxaXpnd29sYnliZnloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI2ODY1NzAsImV4cCI6MjA0ODI2MjU3MH0.B9ptAEn1CJCt0MpwUkqYfg65mTp5SHXRXjl6XdNYmYo";
=======
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  const missing = [];
  if (!supabaseUrl) missing.push("VITE_SUPABASE_URL");
  if (!supabaseAnonKey) missing.push("VITE_SUPABASE_ANON_KEY");
  
  throw new Error(
    `Missing Supabase environment variables: ${missing.join(", ")}. ` +
    `Please set these in .env.local file and restart the dev server. ` +
    `Current values: VITE_SUPABASE_URL=${supabaseUrl ? "SET" : "MISSING"}, ` +
    `VITE_SUPABASE_ANON_KEY=${supabaseAnonKey ? "SET" : "MISSING"}`
  );
}
>>>>>>> af770e5 (docs: add comprehensive Supabase URL cleanup report and improve error messages)

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

