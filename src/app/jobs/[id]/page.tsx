import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { parseJobId } from "@/lib/job-input";
import { daysBetween, needsFollowUp } from "@/lib/follow-up";
import { statusLabels } from "@/lib/status";
import { formatDate } from "@/lib/format";
import { JobForm } from "@/components/JobForm";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusForm } from "@/components/StatusForm";
import { buttonDanger, card, link, muted } from "@/lib/ui";
import { deleteJob, updateJob } from "../actions";

export const metadata: Metadata = { title: "Application" };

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

  return (
    <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{job.company}</h1>
          <p className={`mt-1 text-lg ${muted}`}>{job.role}</p>
          {job.url && (
            <a href={job.url} target="_blank" rel="noopener noreferrer" className={`mt-2 inline-block text-sm ${link}`}>
              Open the job ad ↗
            </a>
          )}
        </div>
        <StatusBadge status={job.status} />
      </div>

      {needsFollowUp(job, now) && (
        <p className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200">
          You applied {daysBetween(job.appliedAt, now)} days ago and haven&apos;t heard back.
          A short, friendly email asking about the process often gets things moving.
        </p>
      )}

      <div className="grid gap-6 md:grid-cols-[1fr_16rem]">
        <section aria-labelledby="edit-heading" className={card}>
          <h2 id="edit-heading" className="mb-4 text-lg font-semibold">
            Details and notes
          </h2>
          <JobForm
            action={updateJob}
            jobId={job.id}
            defaults={job}
            submitLabel="Save changes"
            savedMessage="Saved."
          />
        </section>

        <div className="space-y-6">
          <section aria-labelledby="status-heading" className={card}>
            <h2 id="status-heading" className="mb-3 text-lg font-semibold">
              Status
            </h2>
            <StatusForm id={job.id} status={job.status} label="Status" />
          </section>

          <section aria-labelledby="timeline-heading" className={card}>
            <h2 id="timeline-heading" className="mb-3 text-lg font-semibold">
              Timeline
            </h2>
            <ol className="space-y-3 border-l border-gray-200 pl-4 dark:border-gray-700">
              {job.statusChanges.map((change) => (
                <li key={change.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[1.3rem] top-1.5 size-2 rounded-full bg-blue-600"
                  />
                  <p className="text-sm font-medium">{statusLabels[change.status]}</p>
                  <p className={`text-xs ${muted}`}>{formatDate(change.changedAt)}</p>
                </li>
              ))}
            </ol>
          </section>

          <form action={deleteJob}>
            <input type="hidden" name="id" value={job.id} />
            <input type="hidden" name="from" value="details" />
            <button type="submit" className={`${buttonDanger} w-full`}>
              Delete application
            </button>
          </form>
        </div>
      </div>
    </>
  );
}

export default function JobPage({ params }: PageProps<"/jobs/[id]">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10">
      <Link href="/jobs" className={`mb-6 inline-block text-sm ${link}`}>
        ← All applications
      </Link>
      <Suspense fallback={<p className={muted}>Loading...</p>}>
        <JobDetails params={params} />
      </Suspense>
    </main>
  );
}
