import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

/**
 * Server-only READ client. It uses the Supabase secret (service role) key, so public pages
 * load the same whether or not anyone is signed in. Never use it for writes: those go
 * through createAuthClient() so the database's row rules check who is writing.
 * Never import this from a client component.
 */
export function createClient() {
  const url = supabaseUrl();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) {
    throw new Error("Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local (see README).");
  }
  return createSupabaseClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
