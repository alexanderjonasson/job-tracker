import { JobStatus } from "@/generated/prisma/enums";
import { updateJobStatus } from "@/app/jobs/actions";
import { statusLabels } from "@/lib/status";
import { button, focusRing } from "@/lib/ui";

export function StatusForm({ id, status, label }: { id: number; status: JobStatus; label: string }) {
  return (
    // key: a new status from the server rebuilds the select with it
    <form key={status} action={updateJobStatus} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        defaultValue={status}
        aria-label={label}
        className={`rounded-md border border-rule-strong bg-surface px-2 py-1.5 text-sm ${focusRing}`}>
        {Object.values(JobStatus).map((value) => (
          <option key={value} value={value}>
            {statusLabels[value]}
          </option>
        ))}
      </select>
      <button type="submit" className={button("secondary", "sm")}>
        Update
      </button>
    </form>
  );
}
