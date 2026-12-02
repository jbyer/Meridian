import { ACTIVITY_TYPES } from "@/lib/constants";
import { todayISO } from "@/lib/format";

export function ActivityForm({ action }: { action: (form: FormData) => Promise<void> }) {
  return (
    <form action={action} className="form">
      <div className="field">
        <label htmlFor="occurred_on">Date</label>
        <input id="occurred_on" name="occurred_on" type="date" defaultValue={todayISO()} required />
      </div>
      <div className="field">
        <label htmlFor="type">Type</label>
        <select id="type" name="type" defaultValue="Email">
          {ACTIVITY_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="field span-2">
        <label htmlFor="who">Who (ours / theirs)</label>
        <input id="who" name="who" placeholder="e.g. Jason → Connie Kinnard" />
      </div>
      <div className="field span-2">
        <label htmlFor="summary">What happened</label>
        <textarea id="summary" name="summary" rows={3} required />
      </div>
      <div className="field span-2">
        <label htmlFor="outcome">Outcome / next step</label>
        <input id="outcome" name="outcome" />
      </div>
      <div className="span-2 form-actions">
        <button className="btn btn-primary" type="submit">
          Log activity
        </button>
      </div>
    </form>
  );
}
