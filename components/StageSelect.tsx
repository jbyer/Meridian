"use client";

import { useTransition } from "react";
import { setStage } from "@/app/actions";
import { STAGES, slug } from "@/lib/constants";

export function StageSelect({ id, stage, label }: { id: string; stage: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={`Stage for ${label}`}
      className={`pill-select stage-${slug(stage)}`}
      defaultValue={stage}
      disabled={pending}
      onChange={(e) => {
        const next = e.target.value;
        e.target.className = `pill-select stage-${slug(next)}`;
        start(() => setStage(id, next));
      }}
    >
      {STAGES.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  );
}
