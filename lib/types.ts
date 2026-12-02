export type Target = {
  id: string;
  name: string;
  stage: string;
  next_step: string | null;
  next_step_due: string | null;
  contact: string | null;
  category: string | null;
  offer: string | null;
  value_low: number | null;
  value_high: number | null;
  last_contact: string | null;
  owner: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Activity = {
  id: string;
  target_id: string;
  occurred_on: string;
  type: string;
  who: string | null;
  summary: string;
  outcome: string | null;
  created_by: string | null;
  created_at: string;
};
