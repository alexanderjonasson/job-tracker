import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { JobStatus } from "@/generated/prisma/enums";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { type JobFilters, type StatusFilter, parseFilters } from "@/lib/job-input";
import { daysBetween, followUpAfterDays, needsFollowUp } from "@/lib/follow-up";
import { getStats } from "@/lib/stats";
import { statusLabels } from "@/lib/status";
import { formatDate } from "@/lib/format";
import { JobForm } from "@/components/JobForm";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusForm } from "@/components/StatusForm";
import { buttonDanger, buttonSecondary, card, focusRing, input, link, muted } from "@/lib/ui";
import { createJob, deleteJob } from "./actions";

export const metadata: Metadata = { title: "Applications" };

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={`${card} p-4`}>
      <dt className={`text-sm ${muted}`}>{label}</dt>
      <dd className="mt-1 text-2xl font-semibold">{value}</dd>
    </div>
  );
}

function filterHref(status: StatusFilter, search: string) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (search) params.set("q", search);
  const query = params.toString();
  return query ? `/jobs?${query}` : "/jobs";
}

function whereFor(userId: string, filters: JobFilters, now: Date): Prisma.JobWhereInput {
  const where: Prisma.JobWhereInput = { userId };

  if (filters.status === "followup") {
    where.status = "APPLIED";
    where.appliedAt = { lte: new Date(now.getTime() - followUpAfterDays * 24 * 60 * 60 * 1000) };
  } else if (filters.status) {
    where.status = filters.status;
  }

  if (filters.search) {
    where.OR = [
      { company: { contains: filters.search, mode: "insensitive" } },
      { role: { contains: filters.search, mode: "insensitive" } },
      { notes: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return where;
}

async function Applications({ searchParams }: { searchParams: PageProps<"/jobs">["searchParams"] }) {
  const [user, filters] = await Promise.all([requireUser(), searchParams.then(parseFilters)]);
  await connection();
  const now = new Date();

  const [all, jobs] = await Promise.all([
    prisma.job.findMany({
      where: { userId: user.id },
      select: { status: true, appliedAt: true, statusChanges: { select: { status: true } } },
    }),
    prisma.job.findMany({
      where: whereFor(user.id, filters, now),
      orderBy: { appliedAt: "desc" },
    }),
  ]);

  const stats = getStats(all);
  const followUps = all.filter((job) => needsFollowUp(job, now)).length;
  const counts = Object.fromEntries(
    Object.values(JobStatus).map((status) => [status, all.filter((job) => job.status === status).length]),
  ) as Record<JobStatus, number>;

  const tabs: { status: StatusFilter; label: string; count: number }[] = [
    { status: null, label: "All", count: all.length },
    ...Object.values(JobStatus).map((status) => ({ status, label: statusLabels[status], count: counts[status] })),
    { status: "followup", label: "Follow up", count: followUps },
  ];

  return (
    <>
      <dl className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Applications" value={stats.total} />
        <Stat label="Response rate" value={`${stats.responseRate}%`} />
        <Stat label="Interviews" value={stats.interviews} />
        <Stat label="Offers" value={stats.offers} />
      </dl>

      <details className={`${card} mb-8`} open={all.length === 0}>
        <summary className={`cursor-pointer rounded text-lg font-semibold ${focusRing}`}>
          Add application
        </summary>
        <div className="mt-4">
          <JobForm action={createJob} submitLabel="Add application" savedMessage="Added." />
        </div>
      </details>

      {all.length > 0 && (
        <div className="mb-6 space-y-3">
          <form action="/jobs" role="search" className="flex gap-2">
            {filters.status && <input type="hidden" name="status" value={filters.status} />}
            <label className="flex-1">
              <span className="sr-only">Search company, role or notes</span>
              <input
                type="search"
                name="q"
                defaultValue={filters.search}
                placeholder="Search company, role or notes"
                className={input}
              />
            </label>
            <button type="submit" className={buttonSecondary}>
              Search
            </button>
          </form>

          <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const active = filters.status === tab.status;
              return (
                <Link
                  key={tab.label}
                  href={filterHref(tab.status, filters.search)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-full border px-3 py-1 text-sm font-medium ${focusRing} ${
                    active ?
                      "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
                  }`}>
                  {tab.label} <span className={active ? "" : muted}>{tab.count}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}

      {all.length === 0 ?
        <p className={`rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-700 ${muted}`}>
          No applications yet. Add your first one above.
        </p>
      : jobs.length === 0 ?
        <p className={`p-6 text-center ${muted}`}>
          Nothing matches.{" "}
          <Link href="/jobs" className={link}>
            Show all applications
          </Link>
        </p>
      : <ul className="space-y-3">
          {jobs.map((job) => {
            const waiting = needsFollowUp(job, now);
            return (
              <li key={job.id} className={`${card} p-4`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">
                      <Link href={`/jobs/${job.id}`} className={link}>
                        {job.company}
                      </Link>
                    </h2>
                    <p className={`text-sm ${muted}`}>{job.role}</p>
                  </div>
                  <StatusBadge status={job.status} />
                </div>

                <div className={`mt-2 flex flex-wrap gap-x-3 text-sm ${muted}`}>
                  <span>Applied {formatDate(job.appliedAt)}</span>
                  {waiting && (
                    <span className="font-medium text-amber-700 dark:text-amber-400">
                      No answer in {daysBetween(job.appliedAt, now)} days, time to follow up
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3 dark:border-gray-800">
                  <StatusForm id={job.id} status={job.status} label={`Status for ${job.company}`} />
                  <form action={deleteJob}>
                    <input type="hidden" name="id" value={job.id} />
                    <button type="submit" className={`${buttonDanger} px-3 py-1`} aria-label={`Delete ${job.company}`}>
                      Delete
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      }
    </>
  );
}

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Applications</h1>
      <Suspense fallback={<p className={muted}>Loading applications...</p>}>
        <Applications searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
