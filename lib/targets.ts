import { CATEGORIES, STAGES } from "@/lib/constants";

type Get = (key: string) => unknown;

function text(get: Get, key: string) {
  const raw = get(key);
  const v = raw == null ? "" : String(raw).trim();
  return v === "" ? null : v;
}

function money(get: Get, key: string) {
  const v = text(get, key);
  if (v == null) return null;
  const n = Number(v.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function date(get: Get, key: string) {
  const v = text(get, key);
  return v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
}

export function oneOf<T extends readonly string[]>(list: T, value: string | null) {
  return value && (list as readonly string[]).includes(value) ? value : null;
}

/** Validates a target from a form (FormData.get) or JSON body (obj[key]). Shared by the form and the API. */
export function targetFields(get: Get) {
  const name = text(get, "name");
  if (!name) throw new Error("A target needs a name.");
  return {
    name,
    stage: oneOf(STAGES, text(get, "stage")) ?? "Not started",
    category: oneOf(CATEGORIES, text(get, "category")),
    next_step: text(get, "next_step"),
    next_step_due: date(get, "next_step_due"),
    contact: text(get, "contact"),
    offer: text(get, "offer"),
    value_low: money(get, "value_low"),
    value_high: money(get, "value_high"),
    owner: text(get, "owner"),
    notes: text(get, "notes"),
  };
}

export function formText(form: FormData, key: string) {
  return text((k) => form.get(k), key);
}
