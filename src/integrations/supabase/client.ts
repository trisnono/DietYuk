import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

const rawSupabaseUrl =
  (typeof import.meta !== "undefined" ? import.meta.env?.VITE_SUPABASE_URL : undefined) ??
  (typeof process !== "undefined" ? process.env?.["VITE_SUPABASE_URL"] : undefined) ??
  "";

const rawSupabaseAnonKey =
  (typeof import.meta !== "undefined" ? import.meta.env?.VITE_SUPABASE_ANON_KEY : undefined) ??
  (typeof process !== "undefined" ? process.env?.["VITE_SUPABASE_ANON_KEY"] : undefined) ??
  "";

export const supabaseUrl = rawSupabaseUrl.trim();
export const supabaseAnonKey = rawSupabaseAnonKey.trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient<Database> | null = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: typeof window !== "undefined",
        autoRefreshToken: typeof window !== "undefined",
        detectSessionInUrl: typeof window !== "undefined",
      },
    })
  : null;

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabase) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env terlebih dahulu.",
    );
  }
  return supabase;
}
