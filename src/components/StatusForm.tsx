import { JobStatus } from "@/generated/prisma/enums";
import { updateJobStatus } from "@/app/jobs/actions";
import { statusLabels } from "@/lib/status";
import { buttonSecondary } from "@/lib/ui";

export function StatusForm({ id, status, label }: { id: number; status: JobStatus; label: string }) {
  return (
    // key: a new status from the server rebuilds the select with it
    <form key={status} action={updateJobStatus} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        defaultValue={status}
        aria-label={label}
        className="rounded-lg border border-gray-300 bg-white px-2 py-1 text-sm dark:border-gray-700 dark:bg-gray-950">
        {Object.values(JobStatus).map((value) => (
          <option key={value} value={value}>
            {statusLabels[value]}
          </option>
        ))}
      </select>
      <button type="submit" className={`${buttonSecondary} px-3 py-1`}>
        Update
      </button>
    </form>
  );
}
