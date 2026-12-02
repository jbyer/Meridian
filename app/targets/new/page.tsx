import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer, loginUrl } from "@/lib/auth";
import { createTarget } from "@/app/actions";
import { Shell } from "@/components/Shell";
import { TargetForm } from "@/components/TargetForm";

export const dynamic = "force-dynamic";

export default async function NewTargetPage() {
  // The middleware already sends guests to log in; this is the backstop.
  if (!(await getViewer()).user) redirect(loginUrl("/targets/new"));
  return (
    <Shell active="targets">
      <Link className="crumb" href="/">
        ← All targets
      </Link>
      <h1>Add target</h1>
      <p className="lede">You&rsquo;ll be able to edit or delete this target later. Everyone can see it once it&rsquo;s added.</p>
      <section className="panel">
        <TargetForm action={createTarget} submitLabel="Add target" />
      </section>
    </Shell>
  );
}
