import type { JobStatus } from "@/generated/prisma/enums";

const dayMs = 24 * 60 * 60 * 1000;

// Two weeks without an answer is usually when a short follow-up email is
// worth sending
export const followUpAfterDays = 14;

export function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / dayMs);
}

export function needsFollowUp(
  job: { status: JobStatus; appliedAt: Date },
  now: Date,
): boolean {
  return (
    job.status === "APPLIED" &&
    daysBetween(job.appliedAt, now) >= followUpAfterDays
  );
}
