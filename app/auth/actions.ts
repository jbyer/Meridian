"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/auth";
import { safeRedirect } from "@/lib/auth";

export type AuthState = { error?: string; sentTo?: string; email?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function read(form: FormData) {
  return {
    email: String(form.get("email") ?? "").trim().toLowerCase(),
    password: String(form.get("password") ?? ""),
    next: safeRedirect(form.get("redirect")),
  };
}

export async function signIn(_prev: AuthState, form: FormData): Promise<AuthState> {
  const { email, password, next } = read(form);
  if (!EMAIL.test(email)) return { error: "Enter a valid email address.", email };
  if (!password) return { error: "Enter your password.", email };

  const { error } = await createAuthClient().auth.signInWithPassword({ email, password });
  if (error) {
    const unconfirmed = /not confirmed/i.test(error.message);
    return {
      email,
      error: unconfirmed
        ? "Please confirm your email first: open the link we sent when you signed up."
        : "That email and password don't match an account.",
    };
  }
  revalidatePath("/", "layout");
  redirect(next);
}

export async function signUp(_prev: AuthState, form: FormData): Promise<AuthState> {
  const { email, password, next } = read(form);
  const confirm = String(form.get("confirm") ?? "");
  if (!EMAIL.test(email)) return { error: "Enter a valid email address.", email };
  if (password.length < 8) return { error: "Use a password of at least 8 characters.", email };
  if (password !== confirm) return { error: "The two passwords don't match.", email };

  const h = headers();
  const origin = h.get("origin") ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const { data, error } = await createAuthClient().auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error) {
    return {
      email,
      error: /already registered|already exists/i.test(error.message)
        ? "There's already an account with that email. Log in instead."
        : error.message,
    };
  }
  // Email confirmation off in Supabase: signed in already, go straight on.
  if (data.session) {
    revalidatePath("/", "layout");
    redirect(next);
  }
  // Confirmation on: the emailed link signs them in and returns them to `next`.
  return { sentTo: email };
}

export async function signOut() {
  await createAuthClient().auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}
