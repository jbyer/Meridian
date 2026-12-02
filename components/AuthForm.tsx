"use client";

import Link from "next/link";
import { useFormState, useFormStatus } from "react-dom";
import { signIn, signUp, type AuthState } from "@/app/auth/actions";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button className="btn btn-primary" type="submit" disabled={pending}>
      {pending ? "One moment…" : label}
    </button>
  );
}

export function AuthForm({ mode, redirectTo }: { mode: "login" | "signup"; redirectTo: string }) {
  const [state, action] = useFormState<AuthState, FormData>(mode === "login" ? signIn : signUp, {});
  const switchHref = `/${mode === "login" ? "signup" : "login"}?redirect=${encodeURIComponent(redirectTo)}`;

  if (state.sentTo) {
    return (
      <div className="auth-sent" role="status">
        <h2>Check your email</h2>
        <p>
          We sent a confirmation link to <strong>{state.sentTo}</strong>. Open it in this browser and you&rsquo;ll be
          signed in and taken straight back to where you were.
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="auth-form">
      <input type="hidden" name="redirect" value={redirectTo} />
      {state.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.email ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={mode === "signup" ? 8 : undefined}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          aria-describedby={mode === "signup" ? "password-hint" : undefined}
        />
        {mode === "signup" && (
          <small id="password-hint" className="hint">
            At least 8 characters.
          </small>
        )}
      </div>
      {mode === "signup" && (
        <div className="field">
          <label htmlFor="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
        </div>
      )}
      <Submit label={mode === "login" ? "Log in" : "Create free account"} />
      <p className="auth-switch">
        {mode === "login" ? "New here? " : "Already have an account? "}
        <Link href={switchHref}>{mode === "login" ? "Create a free account" : "Log in"}</Link>
      </p>
    </form>
  );
}
