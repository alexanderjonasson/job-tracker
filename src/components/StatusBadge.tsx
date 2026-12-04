import type { JobStatus } from "@/generated/prisma/enums";
import { statusLabels, statusStyles } from "@/lib/status";

export function StatusBadge({ status }: { status: JobStatus }) {
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
      {statusLabels[status]}
    </span>
  );
}
