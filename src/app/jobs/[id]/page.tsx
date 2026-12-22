import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { parseJobId } from "@/lib/job-input";
import { daysBetween, needsFollowUp } from "@/lib/follow-up";
import { getProgress } from "@/lib/stages";
import { statusLabels } from "@/lib/status";
import { formatDate } from "@/lib/format";
import { DeleteJobButton } from "@/components/DeleteJobButton";
import { JobForm } from "@/components/JobForm";
import { ProgressLabel, StageTrack } from "@/components/StageTrack";
import { StatusForm } from "@/components/StatusForm";
import { button, buttonDanger, link, muted, pageWidth } from "@/lib/ui";
import { deleteJob, undoStatus, updateJob } from "../actions";

export const metadata: Metadata = { title: "Application" };

// Dot colour per status in the timeline
const dotColor = {
  APPLIED: "bg-applied",
  INTERVIEW: "bg-interview",
  OFFER: "bg-offer",
  REJECTED: "bg-rejected",
} as const;

async function JobDetails({ params }: { params: PageProps<"/jobs/[id]">["params"] }) {
  const user = await requireUser();
  const id = parseJobId((await params).id);
  if (id === null) notFound();
  await connection();

  // Someone else's application looks exactly like one that doesn't exist
  const job = await prisma.job.findFirst({
    where: { id, userId: user.id },
    include: { statusChanges: { orderBy: { changedAt: "asc" } } },
  });
  if (!job) notFound();

  const now = new Date();
  const progress = getProgress(job);

  return (
    <>
      <header className="border-b border-rule pb-8">
        <h1 className="text-4xl font-bold tracking-[-0.025em] text-balance sm:text-5xl">{job.company}</h1>
        <p className={`mt-2 text-xl ${muted}`}>{job.role}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-3">
            <StageTrack progress={progress} size="lg" drawAfter={150} />
            <ProgressLabel progress={progress} />
          </div>
          {job.url && (
            <a href={job.url} target="_blank" rel="noopener noreferrer" className={`text-sm ${link}`}>
              Open the job ad (new tab)
            </a>
          )}
        </div>
      </header>

      {needsFollowUp(job, now) && (
        <p className="mt-8 rounded-lg bg-waiting-soft p-5">
          <span className="font-semibold text-waiting">
            You applied {daysBetween(job.appliedAt, now)} days ago and haven&apos;t heard back.
          </span>{" "}
          <span className={muted}>A short, friendly email asking about the process often gets things moving.</span>
        </p>
      )}

      <div className="mt-10 grid gap-12 md:grid-cols-[minmax(0,1fr)_17rem]">
        <section aria-labelledby="edit-heading">
          <h2 id="edit-heading" className="mb-5 text-lg font-semibold">
            Details and notes
          </h2>
          <JobForm action={updateJob} jobId={job.id} defaults={job} submitLabel="Save changes" savedMessage="Saved." />
        </section>

        <aside className="space-y-10">
          <section aria-labelledby="status-heading">
            <h2 id="status-heading" className="mb-3 text-lg font-semibold">
              Status
            </h2>
            <StatusForm id={job.id} status={job.status} label="Status" />
          </section>

          <section aria-labelledby="timeline-heading">
            <h2 id="timeline-heading" className="mb-4 text-lg font-semibold">
              Timeline
            </h2>
            <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[4.5px] before:w-px before:bg-rule-strong">
              {job.statusChanges.map((change) => (
                <li key={change.id} className="settle relative grid grid-cols-[10px_1fr] gap-x-4">
                  <span aria-hidden="true" className={`mt-1.5 size-2.5 rounded-full ${dotColor[change.status]}`} />
                  <div>
                    <p className="font-medium">{statusLabels[change.status]}</p>
                    <p className={`text-sm ${muted}`}>{formatDate(change.changedAt)}</p>
                  </div>
                </li>
              ))}
            </ol>
            {job.statusChanges.length > 1 && (
              <form action={undoStatus} className="mt-5">
                <input type="hidden" name="id" value={job.id} />
                <input type="hidden" name="status" value={job.status} />
                <button type="submit" className={button("secondary", "sm")}>
                  Undo the last step
                </button>
              </form>
            )}
          </section>

          <form action={deleteJob} className="border-t border-rule pt-6">
            <input type="hidden" name="id" value={job.id} />
            <input type="hidden" name="from" value="details" />
            <DeleteJobButton company={job.company} className={`${buttonDanger} -ml-2.5`}>
              Delete application
            </DeleteJobButton>
          </form>
        </aside>
      </div>
    </>
  );
}

export default function JobPage({ params }: PageProps<"/jobs/[id]">) {
  return (
    <main className={`${pageWidth} py-10 sm:py-14`}>
      <Link href="/jobs" className={`mb-8 inline-block text-sm ${link}`}>
        All applications
      </Link>
      <Suspense fallback={<p className={muted}>Loading...</p>}>
        <JobDetails params={params} />
      </Suspense>
    </main>
  );
}
