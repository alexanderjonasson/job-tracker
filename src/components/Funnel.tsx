import type { JobStats } from "@/lib/stats";
import { stagger } from "@/lib/ui";

// The job search as a funnel: how many were sent, how many got an answer,
// and how far they got. Bar widths are shares of everything sent.
export function Funnel({ stats }: { stats: JobStats }) {
  const rows = [
    { label: "Sent", value: stats.total, bar: "bg-applied" },
    { label: "Answered", value: stats.answered, bar: "bg-muted", note: `${stats.responseRate}%` },
    { label: "Interview", value: stats.interviews, bar: "bg-interview" },
    { label: "Offer", value: stats.offers, bar: "bg-offer" },
  ];

  return (
    <dl className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-2.5">
      {rows.map((row, i) => (
        <div key={row.label} className="contents">
          <dt className="text-sm text-muted">{row.label}</dt>
          <div className="h-2 rounded-full bg-rule" aria-hidden="true">
            <div
              className={`bar-grow h-full rounded-full ${row.bar}`}
              style={{ ...stagger(i), width: stats.total ? `${(row.value / stats.total) * 100}%` : 0 }}
            />
          </div>
          <dd className="text-right font-semibold tabular-nums">
            {row.value}
            {row.note && <span className="ml-1.5 text-sm font-normal text-muted">({row.note})</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
