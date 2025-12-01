import { createClient } from "@supabase/supabase-js";

const supabaseUrl = 'https://uaxlpdwikrornvchtjop.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVheGxwZHdpa3Jvcm52Y2h0am9wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxNjg3ODcsImV4cCI6MjA3OTc0NDc4N30.erBHh0sVOuiwqtaJTxYX3_GDmxzrfmKXyf8DDX472DY';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

