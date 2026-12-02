import Link from "next/link";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "@/lib/paging";

type Params = Record<string, string | undefined>;

function href(base: string, params: Params, changes: Params) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...params, ...changes })) {
    if (v) q.set(k, v);
  }
  if (q.get("page") === "1") q.delete("page");
  if (q.get("per") === String(DEFAULT_PAGE_SIZE)) q.delete("per");
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

/** Page numbers to show: first, last, and two either side of the current page. */
function pageList(current: number, pages: number) {
  const out: (number | "…")[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - current) <= 2) out.push(p);
    else if (out[out.length - 1] !== "…") out.push("…");
  }
  return out;
}

export function Pagination({
  base,
  params,
  total,
  current,
  pages,
  per,
  label,
}: {
  base: string;
  params: Params;
  total: number;
  current: number;
  pages: number;
  per: number;
  label: string;
}) {
  if (total === 0) return null;
  const from = (current - 1) * per + 1;
  const to = Math.min(current * per, total);
  const go = (page: number) => href(base, params, { page: String(page) });

  return (
    <nav className="pagination" aria-label={`${label} pages`}>
      <p className="pagination-count">
        Showing <strong>{from}–{to}</strong> of <strong>{total}</strong>
      </p>

      {pages > 1 && (
        <ul className="pagination-pages">
          <li>
            {current > 1 ? (
              <Link href={go(current - 1)} rel="prev">← Prev</Link>
            ) : (
              <span aria-disabled="true">← Prev</span>
            )}
          </li>
          {pageList(current, pages).map((p, i) =>
            p === "…" ? (
              <li key={`gap-${i}`} className="gap" aria-hidden="true">…</li>
            ) : (
              <li key={p}>
                {p === current ? (
                  <span aria-current="page">{p}</span>
                ) : (
                  <Link href={go(p)} aria-label={`Page ${p}`}>{p}</Link>
                )}
              </li>
            ),
          )}
          <li>
            {current < pages ? (
              <Link href={go(current + 1)} rel="next">Next →</Link>
            ) : (
              <span aria-disabled="true">Next →</span>
            )}
          </li>
        </ul>
      )}

      <p className="pagination-size">
        Rows per page:
        {PAGE_SIZES.map((n) =>
          n === per ? (
            <span key={n} aria-current="true">{n}</span>
          ) : (
            <Link key={n} href={href(base, params, { per: String(n), page: undefined })}>{n}</Link>
          ),
        )}
      </p>
    </nav>
  );
}
