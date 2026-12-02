import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { Shell } from "@/components/Shell";
import { Pagination } from "@/components/Pagination";
import { clampPage, readPaging } from "@/lib/paging";

export const dynamic = "force-dynamic";

type Row = {
  id: string;
  occurred_on: string;
  type: string;
  who: string | null;
  summary: string;
  outcome: string | null;
  target_id: string;
  targets: { name: string } | null;
};

export default async function ActivityPage({ searchParams }: { searchParams: { page?: string; per?: string } }) {
  const supabase = createClient();
  const { page, per } = readPaging(searchParams);

  // Count first so an out-of-range ?page lands on the last page instead of an empty one.
  const { count, error: countError } = await supabase.from("activities").select("id", { count: "exact", head: true });
  if (countError) throw new Error(countError.message);
  const total = count ?? 0;
  const paging = clampPage(page, per, total);

  const { data, error } = await supabase
    .from("activities")
    .select("id, occurred_on, type, who, summary, outcome, target_id, targets(name)")
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .range(paging.from, Math.max(paging.from, paging.to - 1));
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as unknown as Row[];

  return (
    <Shell active="activity">
      <div className="page-head">
        <div>
          <h1>Activity</h1>
          <p>Every email, call and meeting across all targets, newest first.</p>
        </div>
      </div>
      {rows.length === 0 ? (
        <div className="empty">
          <h2>No activity logged yet</h2>
          <p>Open a target and log your first touch there.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Target</th>
                <th>Type</th>
                <th>Who</th>
                <th>What happened</th>
                <th>Outcome / next step</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id}>
                  <td className="date">{formatDate(a.occurred_on)}</td>
                  <td>
                    <Link className="target-name" href={`/targets/${a.target_id}`}>
                      {a.targets?.name ?? "—"}
                    </Link>
                  </td>
                  <td>
                    <span className="pill cat-none">{a.type}</span>
                  </td>
                  <td>{a.who ?? "—"}</td>
                  <td className="wide">{a.summary}</td>
                  <td className="medium">{a.outcome ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination base="/activity" params={searchParams} total={total} current={paging.current} pages={paging.pages} per={per} label="Activity" />
    </Shell>
  );
}
