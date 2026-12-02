/** Supabase settings, read from the environment. Safe to import from middleware. */

// Accept the URL as Supabase's API page shows it too (".../rest/v1/"): the client adds that path itself.
export function supabaseUrl() {
  return (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)
    ?.trim()
    .replace(/\/rest\/v1\/?$/, "")
    .replace(/\/+$/, "");
}

/** The publishable (anon) key: used for sign-in and for writes made as the signed-in user. */
export function publishableKey() {
  return (
    process.env.SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
}
