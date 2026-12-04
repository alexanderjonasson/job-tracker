import { type Progress, stages } from "@/lib/stages";
import { statusLabels } from "@/lib/status";

const outcomeColor = (progress: Progress) =>
  progress.rejected ? "rejected"
  : progress.reached === "OFFER" ? "offer"
  : progress.reached === "INTERVIEW" ? "interview"
  : "applied";

// Text colours per outcome, spelled out so Tailwind can see them
const textColor = {
  applied: "text-applied",
  interview: "text-interview",
  offer: "text-offer",
  rejected: "text-rejected",
} as const;

export function describeProgress(progress: Progress): string {
  const reached = statusLabels[progress.reached].toLowerCase();
  return progress.rejected ?
      progress.reached === "APPLIED" ?
        "Rejected after applying"
      : `Rejected after ${reached}`
    : statusLabels[progress.reached];
}

// Applied, interview, offer as three stops on a line. Stops that have been
// reached are filled; a rejection ends the line with a cross. With drawAfter
// (milliseconds) the track draws itself, one stop after the other.
export function StageTrack({
  progress,
  size = "sm",
  drawAfter,
}: {
  progress: Progress;
  size?: "sm" | "lg";
  drawAfter?: number;
}) {
  const color = outcomeColor(progress);
  const reachedIndex = stages.indexOf(progress.reached);
  const gap = size === "lg" ? 64 : 22;
  const r = size === "lg" ? 6 : 4;
  const width = gap * 2 + r * 2 + 2;
  const height = r * 2 + 2;
  const y = height / 2;
  const animated = drawAfter !== undefined;
  const delay = (step: number) => (animated ? { animationDelay: `${drawAfter + step * 130}ms` } : undefined);

  return (
    <svg
      role="img"
      aria-label={describeProgress(progress)}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={`shrink-0 overflow-visible ${textColor[color]} ${animated ? "draw" : ""}`}>
      {stages.map((stage, i) => {
        if (i === 0) return null;
        const reached = i <= reachedIndex;
        return (
          <line
            key={`line-${stage}`}
            x1={r + 1 + gap * (i - 1)}
            x2={r + 1 + gap * i}
            y1={y}
            y2={y}
            strokeWidth={1.5}
            pathLength={1}
            style={delay(i - 0.5)}
            className={reached ? "stroke-current" : "stroke-rule-strong"}
          />
        );
      })}
      {stages.map((stage, i) => {
        const cx = r + 1 + gap * i;
        const reached = i <= reachedIndex;
        const endsHere = progress.rejected && i === reachedIndex;
        if (endsHere) {
          const d = r * 0.75;
          return (
            <g key={stage} style={delay(i)} className="stroke-current" strokeWidth={1.75} strokeLinecap="round">
              <circle cx={cx} cy={y} r={r} className="fill-paper" />
              <path d={`M${cx - d} ${y - d}L${cx + d} ${y + d}M${cx + d} ${y - d}L${cx - d} ${y + d}`} />
            </g>
          );
        }
        return (
          <circle
            key={stage}
            cx={cx}
            cy={y}
            r={reached ? r : r - 0.75}
            strokeWidth={1.5}
            style={delay(i)}
            className={reached ? "fill-current stroke-current" : "fill-paper stroke-rule-strong"}
          />
        );
      })}
    </svg>
  );
}

export function ProgressLabel({ progress }: { progress: Progress }) {
  return (
    <span className={`text-sm font-medium ${textColor[outcomeColor(progress)]}`}>
      {describeProgress(progress)}
    </span>
  );
}
