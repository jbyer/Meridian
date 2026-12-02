export const STAGES = [
  "Not started",
  "Researching",
  "Contacted",
  "Meeting set",
  "Proposal sent",
  "Negotiating",
  "Won",
  "Lost",
  "On hold",
] as const;

export const CATEGORIES = [
  "CVB",
  "Planner network",
  "Corporate sponsor",
  "Hotel / travel",
  "Media",
  "Philanthropy",
  "Data licensee",
] as const;

export const ACTIVITY_TYPES = ["Email", "Call", "LinkedIn", "Meeting", "Event"] as const;

export const IN_CONVERSATION: readonly string[] = ["Contacted", "Meeting set", "Proposal sent", "Negotiating"];
export const CLOSED: readonly string[] = ["Won", "Lost"];

export type Stage = (typeof STAGES)[number];
export type Category = (typeof CATEGORIES)[number];
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** CSS class suffix for a stage pill, e.g. "stage-meeting-set". */
export function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
