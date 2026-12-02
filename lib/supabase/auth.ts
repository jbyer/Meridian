import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { publishableKey, supabaseUrl } from "./env";

/**
 * A client that acts as the visitor: it reads the session from cookies and uses the
 * publishable key, so every write is checked by the database's row level security.
 */
export function createAuthClient() {
  const url = supabaseUrl();
  const key = publishableKey();
  if (!url || !key) {
    throw new Error("Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in .env.local (see README).");
  }
  const store = cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Called from a server component, which can't set cookies. The middleware
          // refreshes the session on every request, so this is safe to ignore.
        }
      },
    },
  });
}
