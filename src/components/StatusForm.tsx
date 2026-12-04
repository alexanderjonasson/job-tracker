"use client";

import { useFormStatus } from "react-dom";
import { JobStatus } from "@/generated/prisma/enums";
import { updateJobStatus } from "@/app/jobs/actions";
import { statusLabels } from "@/lib/status";
import { button, focusRing } from "@/lib/ui";

// Saves as soon as a new status is picked. Without JavaScript the select
// can't submit itself, so the Update button is shown instead.
export function StatusForm({ id, status, label }: { id: number; status: JobStatus; label: string }) {
  return (
    // key: a new status from the server rebuilds the select with it
    <form key={status} action={updateJobStatus} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <StatusSelect status={status} label={label} />
      <noscript>
        <button type="submit" className={button("secondary", "sm")}>
          Update
        </button>
      </noscript>
    </form>
  );
}

function StatusSelect({ status, label }: { status: JobStatus; label: string }) {
  const { pending } = useFormStatus();

  return (
    <select
      name="status"
      defaultValue={status}
      aria-label={label}
      aria-busy={pending}
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
      className={`rounded-md border border-rule-strong bg-surface px-2 py-1.5 text-sm transition-opacity hover:border-ink ${
        pending ? "cursor-progress opacity-60" : ""
      } ${focusRing}`}>
      {Object.values(JobStatus).map((value) => (
        <option key={value} value={value}>
          {statusLabels[value]}
        </option>
      ))}
    </select>
  );
}
