import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIES, CLOSED, IN_CONVERSATION, STAGES, slug } from "@/lib/constants";
import { formatDate, formatMoney, formatRange, isOverdue, todayISO } from "@/lib/format";
import type { Target } from "@/lib/types";
import { Shell } from "@/components/Shell";
import { canEdit, getViewer } from "@/lib/auth";
import { StageSelect } from "@/components/StageSelect";
import { Pagination } from "@/components/Pagination";
import { clampPage, readPaging } from "@/lib/paging";

export const dynamic = "force-dynamic";

type Search = { stage?: string; category?: string; q?: string; show?: string; page?: string; per?: string };

export default async function TargetsPage({ searchParams }: { searchParams: Search }) {
  const supabase = createClient();
  const viewer = await getViewer();

  const { data, error } = await supabase
    .from("targets")
    .select("*")
    .order("next_step_due", { ascending: true, nullsFirst: false })
    .order("name");
  if (error) throw new Error(error.message);
  const all = (data ?? []) as Target[];
  const today = todayISO();

  // Summary always covers every target, regardless of filters.
  const won = all.filter((t) => t.stage === "Won");
  const open = all.filter((t) => !CLOSED.includes(t.stage));
  const stats = {
    targets: all.length,
    inConversation: all.filter((t) => IN_CONVERSATION.includes(t.stage)).length,
    won: won.length,
    overdue: all.filter((t) => isOverdue(t.next_step_due, t.stage, today)).length,
    openHigh: open.reduce((s, t) => s + Number(t.value_high ?? 0), 0),
    wonLow: won.reduce((s, t) => s + Number(t.value_low ?? 0), 0),
  };

  const q = (searchParams.q ?? "").trim().toLowerCase();
  const rows = all.filter((t) => {
    if (searchParams.stage && t.stage !== searchParams.stage) return false;
    if (searchParams.category && t.category !== searchParams.category) return false;
    if (searchParams.show === "overdue" && !isOverdue(t.next_step_due, t.stage, today)) return false;
    if (searchParams.show === "mine" && t.created_by !== viewer.user?.id) return false;
    if (q && ![t.name, t.contact, t.owner, t.notes, t.next_step].some((v) => v?.toLowerCase().includes(q))) return false;
    return true;
  });
  const filtered = rows.length !== all.length;
  const { page, per } = readPaging(searchParams);
  const paging = clampPage(page, per, rows.length);
  const pageRows = rows.slice(paging.from, paging.to);

  return (
    <Shell active="targets">
      <div className="page-head">
        <div>
          <p className="eyebrow">The Meridian</p>
          <h1>{searchParams.show === "mine" ? "Targets you added" : "Launch outreach"}</h1>
          <p>CVBs, sponsors and partners for The Meridian, sorted by next step due.</p>
        </div>
      </div>
      {!viewer.user && (
        <p className="guest-note">
          Anyone can browse and search. <Link href="/signup?redirect=%2Ftargets%2Fnew">Create a free account</Link> to add
          targets and log outreach.
        </p>
      )}

      <section className="stats" aria-label="Pipeline summary">
        <Stat label="Targets" value={stats.targets} />
        <Stat label="In conversation" value={stats.inConversation} />
        <Stat label="Won" value={stats.won} />
        <Stat label="Overdue next steps" value={stats.overdue} alert={stats.overdue > 0} href="/?show=overdue" />
        <Stat label="Open pipeline (high est.)" value={formatMoney(stats.openHigh)} />
        <Stat label="Won (low est.)" value={formatMoney(stats.wonLow)} />
      </section>

      <form className="filters" method="get">
        <div className="field grow">
          <label htmlFor="q">Search</label>
          <input id="q" name="q" placeholder="Organization, contact, owner, notes" defaultValue={searchParams.q ?? ""} />
        </div>
        <div className="field">
          <label htmlFor="f-stage">Stage</label>
          <select id="f-stage" name="stage" defaultValue={searchParams.stage ?? ""}>
            <option value="">All stages</option>
            {STAGES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-category">Category</label>
          <select id="f-category" name="category" defaultValue={searchParams.category ?? ""}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        {searchParams.per && <input type="hidden" name="per" value={searchParams.per} />}
        {(searchParams.show === "overdue" || searchParams.show === "mine") && (
          <input type="hidden" name="show" value={searchParams.show} />
        )}
        <button className="btn" type="submit">
          Filter
        </button>
        {filtered && (
          <Link className="btn" href="/">
            Clear
          </Link>
        )}
      </form>

      {rows.length === 0 ? (
        <div className="empty">
          <h2>{all.length === 0 ? "No targets yet" : "No targets match these filters"}</h2>
          <p>
            {all.length === 0
              ? "Add your first target, or run supabase/seed.sql to load the launch list."
              : searchParams.show === "mine"
                ? "Targets you add will show up here."
                : "Clear the filters to see every target."}
          </p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Target</th>
                <th>Stage</th>
                <th>Next step</th>
                <th>Due</th>
                <th>Category</th>
                <th className="num">Est. value / yr</th>
                <th>Last contact</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((t) => {
                const late = isOverdue(t.next_step_due, t.stage, today);
                return (
                  <tr key={t.id}>
                    <td>
                      <Link className="target-name" href={`/targets/${t.id}`}>
                        {t.name}
                      </Link>
                      {t.contact && <span className="sub">{t.contact}</span>}
                    </td>
                    <td>
                      {canEdit(viewer, t.created_by) ? (
                        <StageSelect id={t.id} stage={t.stage} label={t.name} />
                      ) : (
                        <span className={`pill stage-${slug(t.stage)}`}>{t.stage}</span>
                      )}
                    </td>
                    <td className="medium">{t.next_step ?? "—"}</td>
                    <td className={`date ${late ? "overdue" : ""}`}>
                      {formatDate(t.next_step_due)}
                      {late && <span className="overdue-tag">Overdue</span>}
                    </td>
                    <td>
                      {t.category ? <span className={`pill cat-${slug(t.category)}`}>{t.category}</span> : "—"}
                    </td>
                    <td className="num">{formatRange(t.value_low, t.value_high)}</td>
                    <td className="date">{formatDate(t.last_contact)}</td>
                    <td>{t.owner ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination base="/" params={searchParams} total={rows.length} current={paging.current} pages={paging.pages} per={per} label="Targets" />
    </Shell>
  );
}

function Stat({ label, value, alert, href }: { label: string; value: string | number; alert?: boolean; href?: string }) {
  const body = (
    <>
      <span className="stat-label">{label}</span>
      <span className={`stat-value ${alert ? "alert" : ""}`}>{value}</span>
    </>
  );
  return href ? (
    <Link className="stat" href={href}>
      {body}
    </Link>
  ) : (
    <div className="stat">{body}</div>
  );
}
