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
import { DeleteJobButton } from "@/components/DeleteJobButton";
import { JobBoard } from "@/components/JobBoard";
import { Funnel } from "@/components/Funnel";
import { ProgressLabel, StageTrack } from "@/components/StageTrack";
import { StatusForm } from "@/components/StatusForm";
import { button, focusRing, input, link, muted, pageWidth, stagger } from "@/lib/ui";
import { deleteJob } from "./actions";

export const metadata: Metadata = { title: "Applications" };

type View = "list" | "board";

function filterHref(status: StatusFilter, search: string, view: View) {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (search) params.set("q", search);
  if (view === "board") params.set("view", "board");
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
  const [user, params] = await Promise.all([requireUser(), searchParams]);
  const filters = parseFilters(params);
  const view: View = params.view === "board" ? "board" : "list";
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

  // A coloured dot per status in the sidebar, the same colours as the funnel
  const dots: Record<string, string> = {
    APPLIED: "bg-applied",
    INTERVIEW: "bg-interview",
    OFFER: "bg-offer",
    REJECTED: "bg-rejected",
    followup: "bg-waiting",
  };

  return (
    <div className="lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-12">
      <aside aria-label="Overview" className="lg:sticky lg:top-8 lg:self-start">
        <nav
          aria-label="Filter by status"
          className="-mx-1 flex gap-1 overflow-x-auto [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-0.5">
          {tabs.map((tab) => {
            const active = filters.status === tab.status;
            return (
              <Link
                key={tab.label}
                href={filterHref(tab.status, filters.search, view)}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap ${focusRing} ${
                  active ? "bg-accent-soft font-semibold text-ink" : "text-muted hover:bg-rule/60 hover:text-ink"
                }`}>
                <span
                  aria-hidden="true"
                  className={`size-2 shrink-0 rounded-full ${tab.status ? dots[tab.status] : "border border-muted"}`}
                />
                <span className="lg:flex-1">{tab.label}</span>
                <span className="text-muted tabular-nums">{tab.count}</span>
              </Link>
            );
          })}
        </nav>

        {all.length > 0 && (
          <section aria-label="Summary" className="mt-8 hidden border-t border-rule pt-6 lg:block">
            <Funnel stats={stats} />
            <p className={`mt-5 text-sm ${muted}`}>
              {followUps > 0 ?
                <>
                  <span className="font-semibold text-waiting">
                    {followUps === 1 ? "1 application has" : `${followUps} have`} waited over {followUpAfterDays} days.
                  </span>{" "}
                  A short, friendly email asking about the process often gets things moving.
                </>
              : `Applications without an answer after ${followUpAfterDays} days show up under Waiting for an answer.`}
            </p>
          </section>
        )}
      </aside>

      <div className="mt-6 lg:mt-0">
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-4">
          <h1 className="text-2xl font-bold tracking-[-0.02em]">Applications</h1>
          <AddJob startOpen={all.length === 0} />
        </div>

        {all.length === 0 ?
          <p className={`mt-10 max-w-[52ch] ${muted}`}>
            Nothing here yet. Add the first job you&apos;ve applied for, and it shows up here with where it stands.
          </p>
        : <>
            {/* On small screens the funnel sits above the list instead of in the sidebar */}
            <section aria-label="Summary" className="mt-6 border-y border-rule py-5 lg:hidden">
              <Funnel stats={stats} />
            </section>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <form action="/jobs" role="search" className="flex w-full max-w-md gap-2">
                {filters.status && <input type="hidden" name="status" value={filters.status} />}
                {view === "board" && <input type="hidden" name="view" value="board" />}
                <label className="flex-1">
                  <span className="sr-only">Search company, role or notes</span>
                  <input
                    type="search"
                    name="q"
                    defaultValue={filters.search}
                    placeholder="Search company, role or notes"
                    className={`${input} py-1.5 text-sm`}
                  />
                </label>
                <button type="submit" className={button("secondary", "sm")}>
                  Search
                </button>
              </form>

              <nav aria-label="View" className="flex rounded-md border border-rule-strong p-0.5 text-sm">
                {(["list", "board"] as const).map((option) => (
                  <Link
                    key={option}
                    href={filterHref(filters.status, filters.search, option)}
                    aria-current={view === option ? "page" : undefined}
                    className={`rounded-[5px] px-3 py-1 font-medium capitalize transition-colors ${focusRing} ${
                      view === option ? "bg-ink text-paper" : "text-muted hover:text-ink"
                    }`}>
                    {option}
                  </Link>
                ))}
              </nav>
            </div>

            {jobs.length === 0 ?
              <p className={`py-10 ${muted}`}>
                Nothing matches.{" "}
                <Link href="/jobs" className={link}>
                  Show all applications
                </Link>
              </p>
            : view === "board" ?
              <JobBoard
                jobs={jobs.map((job) => ({
                  id: job.id,
                  company: job.company,
                  role: job.role,
                  status: job.status,
                  applied: formatDate(job.appliedAt),
                  waitingDays: needsFollowUp(job, now) ? daysBetween(job.appliedAt, now) : null,
                }))}
              />
            : <div className="mt-4 md:overflow-x-auto">
                {/* A table on wide screens; on phones each row becomes a small block.
                    40rem fits beside the sidebar at 1024 px without hiding Delete. */}
                <table className="w-full text-sm max-md:block md:min-w-[40rem]">
                  <caption className="sr-only">
                    {jobs.length} {jobs.length === 1 ? "application" : "applications"}
                  </caption>
                  <thead className="max-md:sr-only">
                    <tr className={`border-b border-rule-strong text-left text-xs ${muted}`}>
                      <th scope="col" className="w-full py-2 pr-4 font-medium">
                        Company and role
                      </th>
                      <th scope="col" className="py-2 pr-4 font-medium">
                        Applied
                      </th>
                      <th scope="col" className="py-2 pr-4 font-medium">
                        Progress
                      </th>
                      <th scope="col" className="py-2 font-medium">
                        Status
                      </th>
                      <th scope="col" className="py-2">
                        <span className="sr-only">Delete</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule max-md:block">
                    {jobs.map((job, i) => {
                      const progress = getProgress(job);
                      const waiting = needsFollowUp(job, now);
                      return (
                        <tr
                          key={job.id}
                          style={stagger(i)}
                          className="settle align-middle hover:bg-surface max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-4 max-md:gap-y-2 max-md:py-4">
                          <td className="py-3 pr-4 max-md:p-0 md:max-w-0">
                            <Link
                              href={`/jobs/${job.id}`}
                              className={`block truncate rounded-sm font-semibold hover:text-accent ${focusRing}`}>
                              {job.company}
                            </Link>
                            <span className={`block truncate ${muted}`}>{job.role}</span>
                          </td>
                          <td className="py-3 pr-4 whitespace-nowrap tabular-nums max-md:p-0 max-md:text-right">
                            {formatDate(job.appliedAt)}
                            {waiting && (
                              <span className="block text-xs font-medium text-waiting [font-variant-numeric:normal]">
                                {daysBetween(job.appliedAt, now)} days, no answer
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4 max-md:col-span-2 max-md:p-0">
                            <span className="flex items-center gap-2.5 whitespace-nowrap md:flex-col md:items-start md:gap-1">
                              <StageTrack progress={progress} />
                              <ProgressLabel progress={progress} />
                            </span>
                          </td>
                          <td className="py-3 max-md:p-0">
                            <StatusForm id={job.id} status={job.status} label={`Status for ${job.company}`} />
                          </td>
                          <td className="py-3 pl-2 text-right max-md:p-0">
                            <form action={deleteJob}>
                              <input type="hidden" name="id" value={job.id} />
                              <DeleteJobButton
                                company={job.company}
                                className={button("danger", "sm")}
                                aria-label={`Delete ${job.company}`}>
                                Delete
                              </DeleteJobButton>
                            </form>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            }
          </>
        }
      </div>
    </div>
  );
}

export default function JobsPage({ searchParams }: PageProps<"/jobs">) {
  return (
    <main className={`${pageWidth} py-8 sm:py-10`}>
      <Suspense fallback={<p className={muted}>Loading your applications...</p>}>
        <Applications searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
