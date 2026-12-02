import { CLOSED } from "./constants";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export function formatMoney(value: number | null | undefined) {
  return value == null ? "—" : money.format(Number(value));
}

export function formatRange(low: number | null, high: number | null) {
  if (low == null && high == null) return "—";
  if (low != null && high != null && Number(low) !== Number(high)) return `${formatMoney(low)}–${formatMoney(high)}`;
  return formatMoney(low ?? high);
}

/** Dates are stored as plain YYYY-MM-DD; format without timezone shifts. */
export function formatDate(iso: string | null | undefined) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export function isOverdue(due: string | null, stage: string, today = todayISO()) {
  return !!due && due < today && !CLOSED.includes(stage);
}
