import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://nluumqqqizgwolbybfyh.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sdXVtcXFxaXpnd29sYnliZnloIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI2ODY1NzAsImV4cCI6MjA0ODI2MjU3MH0.B9ptAEn1CJCt0MpwUkqYfg65mTp5SHXRXjl6XdNYmYo";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

