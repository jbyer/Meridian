import { CATEGORIES, STAGES } from "@/lib/constants";
import type { Target } from "@/lib/types";

export function TargetForm({
  action,
  target,
  submitLabel,
}: {
  action: (form: FormData) => Promise<void>;
  target?: Partial<Target>;
  submitLabel: string;
}) {
  const t = target ?? {};
  return (
    <form action={action} className="form">
      <div className="field span-2">
        <label htmlFor="name">Organization</label>
        <input id="name" name="name" required defaultValue={t.name ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="stage">Stage</label>
        <select id="stage" name="stage" defaultValue={t.stage ?? "Not started"}>
          {STAGES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" defaultValue={t.category ?? ""}>
          <option value="">—</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="field span-2">
        <label htmlFor="contact">Contact / point of entry</label>
        <input id="contact" name="contact" defaultValue={t.contact ?? ""} />
      </div>
      <div className="field span-2">
        <label htmlFor="next_step">Next step</label>
        <input id="next_step" name="next_step" defaultValue={t.next_step ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="next_step_due">Next step due</label>
        <input id="next_step_due" name="next_step_due" type="date" defaultValue={t.next_step_due ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="owner">Owner</label>
        <input id="owner" name="owner" defaultValue={t.owner ?? ""} />
      </div>
      <div className="field span-2">
        <label htmlFor="offer">Offer</label>
        <input id="offer" name="offer" defaultValue={t.offer ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="value_low">Value, low estimate ($/yr)</label>
        <input id="value_low" name="value_low" inputMode="numeric" defaultValue={t.value_low ?? ""} />
      </div>
      <div className="field">
        <label htmlFor="value_high">Value, high estimate ($/yr)</label>
        <input id="value_high" name="value_high" inputMode="numeric" defaultValue={t.value_high ?? ""} />
      </div>
      <div className="field span-2">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" name="notes" rows={4} defaultValue={t.notes ?? ""} />
      </div>
      <div className="span-2 form-actions">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
