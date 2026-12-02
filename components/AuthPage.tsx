import { redirect } from "next/navigation";
import { getViewer, safeRedirect } from "@/lib/auth";
import { Shell } from "@/components/Shell";
import { AuthForm } from "@/components/AuthForm";

const COPY = {
  login: {
    title: "Log in",
    go: "Log in",
    general: "Log in to add targets, log activity and edit what you've added.",
  },
  signup: {
    title: "Create a free account",
    go: "Sign up",
    general: "A free account lets you add targets, log activity and edit what you've added. Browsing stays open to everyone.",
  },
};

export async function AuthPage({
  mode,
  searchParams,
}: {
  mode: "login" | "signup";
  searchParams: { redirect?: string; error?: string };
}) {
  const next = safeRedirect(searchParams.redirect);
  if ((await getViewer()).user) redirect(next);
  const copy = COPY[mode];

  return (
    <Shell>
      <section className="auth-card" aria-labelledby="auth-h">
        <h1 id="auth-h">{copy.title}</h1>
        {next.startsWith("/targets/new") ? (
          <p className="auth-why">
            Browsing is open to everyone. <strong>Adding a target needs a free account</strong>, so we know who
            submitted it and you can edit it later. {copy.go} and you&rsquo;ll go straight to the form.
          </p>
        ) : (
          <p className="auth-why">{copy.general}</p>
        )}
        {searchParams.error === "link" && (
          <p className="form-error" role="alert">
            That sign-in link has expired or was already used. Log in below, or sign up again.
          </p>
        )}
        <AuthForm mode={mode} redirectTo={next} />
      </section>
    </Shell>
  );
}
