import "server-only";
import { cache } from "react";
import { createAuthClient } from "@/lib/supabase/auth";

export type Viewer =
  | { user: null; isAdmin: false }
  | { user: { id: string; email: string }; isAdmin: boolean };

const GUEST: Viewer = { user: null, isAdmin: false };

/** Who is looking at the page. Never throws: a missing or broken session means a guest. */
export const getViewer = cache(async (): Promise<Viewer> => {
  try {
    const supabase = createAuthClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return GUEST;
    const { data: isAdmin } = await supabase.rpc("is_admin");
    return { user: { id: user.id, email: user.email ?? "" }, isAdmin: isAdmin === true };
  } catch {
    return GUEST;
  }
});

/** Owners can change what they added; admins can change anything (including seeded rows). */
export function canEdit(viewer: Viewer, createdBy: string | null | undefined) {
  return viewer.user != null && (viewer.isAdmin || createdBy === viewer.user.id);
}

/** Only follow same-site paths after sign-in, never another domain. */
export function safeRedirect(value: unknown, fallback = "/") {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : fallback;
}

export function loginUrl(next: string) {
  return `/login?redirect=${encodeURIComponent(next)}`;
}
