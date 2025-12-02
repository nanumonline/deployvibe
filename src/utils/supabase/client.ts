import { createClient } from "@supabase/supabase-js";

// Hardcoded Supabase credentials (Lovable doesn't support .env files)
const supabaseUrl = "https://ajqvcrvsgbksrnojmnzo.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFqcXZjcnZzZ2Jrc3Jub2ptbnpvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI2OTcwMTYsImV4cCI6MjA0ODI3MzAxNn0.A_NDgfMxr8EBWxJlWoyx3gAqHQ8ghjBPPTsJLlNJqKI";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
