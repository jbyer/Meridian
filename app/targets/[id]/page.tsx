import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addActivity, deleteActivity, deleteTarget, updateTarget } from "@/app/actions";
import { slug } from "@/lib/constants";
import { formatDate, formatRange, isOverdue } from "@/lib/format";
import type { Activity, Target } from "@/lib/types";
import { Shell } from "@/components/Shell";
import { TargetForm } from "@/components/TargetForm";
import { ActivityForm } from "@/components/ActivityForm";
import { ConfirmButton } from "@/components/ConfirmButton";
import { canEdit, getViewer, loginUrl } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function TargetPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { saved?: string; added?: string };
}) {
  const supabase = createClient();
  const viewer = await getViewer();

  const [{ data: target }, { data: activities }] = await Promise.all([
    supabase.from("targets").select("*").eq("id", params.id).maybeSingle(),
    supabase.from("activities").select("*").eq("target_id", params.id).order("occurred_on", { ascending: false }).order("created_at", { ascending: false }),
  ]);
  if (!target) notFound();
  const t = target as Target;
  const log = (activities ?? []) as Activity[];
  const late = isOverdue(t.next_step_due, t.stage);
  const editable = canEdit(viewer, t.created_by);
  const here = `/targets/${t.id}`;

  return (
    <Shell active="targets">
      <Link className="crumb" href="/">
        ← All targets
      </Link>
      <div className="page-head">
        <div>
          <h1>{t.name}</h1>
          <p className="meta-row">
            <span className={`pill stage-${slug(t.stage)}`}>{t.stage}</span>
            {t.category && <span className={`pill cat-${slug(t.category)}`}>{t.category}</span>}
            <span>{formatRange(t.value_low, t.value_high)} / yr</span>
            <span className={late ? "overdue" : undefined}>
              Next step due {formatDate(t.next_step_due)}
              {late && <span className="overdue-tag">Overdue</span>}
            </span>
          </p>
        </div>
      </div>
      {searchParams.saved && <p className="notice">Changes saved.</p>}
      {searchParams.added && <p className="notice">Target added. You can edit it here any time.</p>}

      <div className="detail-grid">
        <section className="panel" aria-labelledby="details-h">
          <h2 id="details-h">Details</h2>
          {editable ? (
            <>
              <TargetForm action={updateTarget.bind(null, t.id)} target={t} submitLabel="Save changes" />
              <form action={deleteTarget.bind(null, t.id)}>
                <ConfirmButton message={`Delete ${t.name} and its activity log? This can't be undone.`}>
                  Delete target
                </ConfirmButton>
              </form>
            </>
          ) : (
            <>
              <dl className="details">
                <Detail label="Contact" value={t.contact} />
                <Detail label="Next step" value={t.next_step} />
                <Detail label="What we offer" value={t.offer} />
                <Detail label="Owner" value={t.owner} />
                <Detail label="Last contact" value={formatDate(t.last_contact)} />
                <Detail label="Notes" value={t.notes} />
              </dl>
              <p className="sub">
                {viewer.user ? (
                  "Only the person who added this target, or an admin, can edit it."
                ) : (
                  <>
                    <Link href={loginUrl(here)}>Log in</Link> to edit targets you&rsquo;ve added.
                  </>
                )}
              </p>
            </>
          )}
        </section>

        <section className="panel" aria-labelledby="activity-h">
          <h2 id="activity-h">Activity</h2>
          {viewer.user ? (
            <ActivityForm action={addActivity.bind(null, t.id)} />
          ) : (
            <p className="guest-note">
              <Link href={loginUrl(here)}>Log in</Link> or{" "}
              <Link href={`/signup?redirect=${encodeURIComponent(here)}`}>create a free account</Link> to log outreach.
            </p>
          )}
          {log.length === 0 ? (
            <p className="sub">No activity yet.</p>
          ) : (
            <ul className="timeline">
              {log.map((a) => (
                <li key={a.id}>
                  <div className="timeline-meta">
                    <strong>{formatDate(a.occurred_on)}</strong>
                    <span className="pill cat-none">{a.type}</span>
                    {a.who && <span>{a.who}</span>}
                  </div>
                  <p>{a.summary}</p>
                  {a.outcome && <p className="outcome">→ {a.outcome}</p>}
                  {canEdit(viewer, a.created_by) && (
                    <form action={deleteActivity.bind(null, a.id, t.id)} className="timeline-actions">
                      <ConfirmButton message="Delete this activity entry?" className="link-button">
                        Delete
                      </ConfirmButton>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Shell>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value && value !== "—" ? value : "—"}</dd>
    </div>
  );
}
