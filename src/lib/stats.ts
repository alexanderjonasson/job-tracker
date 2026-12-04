import type { JobStatus } from "@/generated/prisma/enums";

type JobWithHistory = {
  status: JobStatus;
  statusChanges: { status: JobStatus }[];
};

export type JobStats = {
  total: number;
  answered: number;
  responseRate: number;
  interviews: number;
  offers: number;
};

// Counts from the history rather than the current status: an application
// that got an interview and then a rejection still counts as an interview.
// Any status other than "Applied" means the company answered.
export function getStats(jobs: JobWithHistory[]): JobStats {
  const reached = (job: JobWithHistory, status: JobStatus) =>
    job.status === status ||
    job.statusChanges.some((change) => change.status === status);

  const answered = jobs.filter((job) => job.status !== "APPLIED").length;

  return {
    total: jobs.length,
    answered,
    responseRate: jobs.length ? Math.round((answered / jobs.length) * 100) : 0,
    interviews: jobs.filter((job) => reached(job, "INTERVIEW")).length,
    offers: jobs.filter((job) => reached(job, "OFFER")).length,
  };
}
