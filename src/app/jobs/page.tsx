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
import { getProgress } from "@/lib/stages";
import { statusLabels } from "@/lib/status";
import { formatDate } from "@/lib/format";
import { AddJob } from "@/components/AddJob";
import { Funnel } from "@/components/Funnel";
import { ProgressLabel, StageTrack } from "@/components/StageTrack";
import { StatusForm } from "@/components/StatusForm";
import { button, buttonSecondary, focusRing, input, link, muted, pageWidth } from "@/lib/ui";
import { deleteJob } from "./actions";

export const metadata: Metadata = { title: "Applications" };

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
      include: { statusChanges: { select: { status: true } } },
    }),
  ]);

  const stats = getStats(all);
  const followUps = all.filter((job) => needsFollowUp(job, now)).length;
  const count = (status: JobStatus) => all.filter((job) => job.status === status).length;

  const tabs: { status: StatusFilter; label: string; count: number }[] = [
    { status: null, label: "All", count: all.length },
    ...Object.values(JobStatus).map((status) => ({ status, label: statusLabels[status], count: count(status) })),
    { status: "followup", label: "Waiting for an answer", count: followUps },
  ];

  return (
    <>
      <div className="grid grid-cols-[1fr_auto] items-center">
        <h1 className="text-3xl font-bold tracking-[-0.02em] sm:text-4xl">Applications</h1>
        <AddJob startOpen={all.length === 0} />
      </div>

      {all.length === 0 ?
        <p className={`mt-10 max-w-[52ch] ${muted}`}>
          Nothing here yet. Add the first job you&apos;ve applied for, and it shows up here with
          where it stands.
        </p>
      : <>
          <section
            aria-label="Summary"
            className="mt-10 grid gap-8 border-y border-rule py-8 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-14">
            <Funnel stats={stats} />
            <div className="self-center">
              {followUps > 0 ?
                <div className="rounded-lg bg-waiting-soft p-5">
                  <p className="font-semibold text-waiting">
                    {followUps === 1 ?
                      "1 application has"
                    : `${followUps} applications have`}{" "}
                    waited more than {followUpAfterDays} days for an answer
                  </p>
                  <p className={`mt-1 text-sm ${muted}`}>
                    A short, friendly email asking about the process often gets things moving.
                  </p>
                  {filters.status !== "followup" && (
                    <Link href={filterHref("followup", "")} className={`mt-3 inline-block text-sm font-semibold ${link}`}>
                      Show {followUps === 1 ? "it" : "them"}
                    </Link>
                  )}
                </div>
              : <p className={muted}>
                  Nothing to follow up on. Applications without an answer after {followUpAfterDays} days show
                  up here.
                </p>
              }
            </div>
          </section>

          <div className="mt-8 flex flex-col gap-4">
            <form action="/jobs" role="search" className="flex max-w-xl gap-2">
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

            <nav aria-label="Filter by status" className="-mx-1 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-rule [scrollbar-width:none]">
              {tabs.map((tab) => {
                const active = filters.status === tab.status;
                return (
                  <Link
                    key={tab.label}
                    href={filterHref(tab.status, filters.search)}
                    aria-current={active ? "page" : undefined}
                    className={`-mb-px shrink-0 border-b-2 px-3 py-2.5 text-sm whitespace-nowrap ${focusRing} ${
                      active ? "border-accent font-semibold text-ink" : "border-transparent text-muted hover:text-ink"
                    }`}>
                    {tab.label} <span className="ml-0.5 text-muted">{tab.count}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {jobs.length === 0 ?
            <p className={`py-10 ${muted}`}>
              Nothing matches.{" "}
              <Link href="/jobs" className={link}>
                Show all applications
              </Link>
            </p>
          : <ul className="divide-y divide-rule">
              {jobs.map((job) => {
                const progress = getProgress(job);
                const waiting = needsFollowUp(job, now);
                return (
                  <li
                    key={job.id}
                    className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-[minmax(0,1fr)_11rem_auto] md:items-center">
                    <div className="min-w-0">
                      <h2 className="truncate text-[1.0625rem] font-semibold">
                        <Link href={`/jobs/${job.id}`} className={`rounded-sm hover:text-accent ${focusRing}`}>
                          {job.company}
                        </Link>
                      </h2>
                      <p className={`truncate ${muted}`}>{job.role}</p>
                      <p className="mt-1 text-sm">
                        <span className={muted}>Applied {formatDate(job.appliedAt)}</span>
                        {waiting && (
                          <span className="ml-3 font-medium text-waiting">
                            {daysBetween(job.appliedAt, now)} days without an answer
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1.5">
                      <StageTrack progress={progress} />
                      <ProgressLabel progress={progress} />
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusForm id={job.id} status={job.status} label={`Status for ${job.company}`} />
                      <form action={deleteJob}>
                        <input type="hidden" name="id" value={job.id} />
                        <button type="submit" className={button("danger", "sm")} aria-label={`Delete ${job.company}`}>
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
      }
    </>
  );
}

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <main className={`${pageWidth} py-10 sm:py-14`}>
      <Suspense fallback={<p className={muted}>Loading your applications...</p>}>
        <Applications searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
