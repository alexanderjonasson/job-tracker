import type { JobStatus } from "@/generated/prisma/enums";

// The road an application travels. A rejection can happen at any point,
// so it isn't a stage of its own: it ends the road where it stood.
export const stages = ["APPLIED", "INTERVIEW", "OFFER"] as const;
export type Stage = (typeof stages)[number];

export type Progress = { reached: Stage; rejected: boolean };

export function getProgress(job: {
  status: JobStatus;
  statusChanges: { status: JobStatus }[];
}): Progress {
  const seen = new Set<JobStatus>([job.status, ...job.statusChanges.map((c) => c.status)]);
  const reached = [...stages].reverse().find((stage) => seen.has(stage)) ?? "APPLIED";
  return { reached, rejected: job.status === "REJECTED" };
}
