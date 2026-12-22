"use client";

import {
  type DragEvent,
  startTransition,
  useOptimistic,
  useState,
  ViewTransition,
} from "react";
import Link from "next/link";
import { JobStatus } from "@/generated/prisma/enums";
import { undoStatus, updateJobStatus } from "@/app/jobs/actions";
import { statusLabels } from "@/lib/status";
import { button, focusRing, muted, stagger } from "@/lib/ui";
import { StatusForm } from "./StatusForm";

export type BoardJob = {
  id: number;
  company: string;
  role: string;
  status: JobStatus;
  applied: string;
  // Days without an answer, when it is long enough to follow up
  waitingDays: number | null;
};

const columnColor: Record<JobStatus, string> = {
  APPLIED: "bg-applied",
  INTERVIEW: "bg-interview",
  OFFER: "bg-offer",
  REJECTED: "bg-rejected",
};

// One column per status. Cards can be dragged to another column, and the
// status select on every card does the same for keyboards, screen readers
// and touch screens, where dragging isn't an option.
export function JobBoard({ jobs }: { jobs: BoardJob[] }) {
  const [board, moveJob] = useOptimistic(
    jobs,
    (current, { id, status }: { id: number; status: JobStatus }) =>
      current.map((job) => (job.id === id ? { ...job, status } : job)),
  );
  const [dragging, setDragging] = useState<number | null>(null);
  // Cards that have moved skip the opening animation when they remount in
  // their new column, so they land instead of fading in again
  const [moved, setMoved] = useState<ReadonlySet<number>>(new Set());
  // The latest move, to offer to undo it. Undone, the card is back where it was and
  // the offer goes away by itself.
  const [last, setLast] = useState<{ id: number; from: JobStatus } | null>(null);
  const lastJob = jobs.find((job) => job.id === last?.id && job.status !== last.from);
  const markMoved = (id: number, from: JobStatus) => {
    setMoved((current) => new Set(current).add(id));
    setLast({ id, from });
  };
  const [over, setOver] = useState<JobStatus | null>(null);

  function drop(event: DragEvent, status: JobStatus) {
    event.preventDefault();
    setOver(null);
    const id = Number(event.dataTransfer.getData("text/plain"));
    const job = board.find((j) => j.id === id);
    if (!job || job.status === status) return;

    const formData = new FormData();
    formData.set("id", String(id));
    formData.set("status", status);
    // The card moves at once; the server's answer replaces it when it comes.
    // Being a Transition, the move is animated by the ViewTransition below.
    markMoved(id, job.status);
    startTransition(async () => {
      moveJob({ id, status });
      await updateJobStatus(formData);
    });
  }

  return (
    <>
      <div className="mt-6 flex min-h-9 flex-wrap items-center gap-3 text-sm">
        <p role="status">
          {lastJob && `${lastJob.company} moved to ${statusLabels[lastJob.status]}.`}
        </p>
        {lastJob && (
          <form action={undoStatus}>
            <input type="hidden" name="id" value={lastJob.id} />
            <input type="hidden" name="status" value={lastJob.status} />
            <button type="submit" className={button("secondary", "sm")}>
              Undo
            </button>
          </form>
        )}
      </div>
      <div className="mt-2 -mx-5 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 lg:mx-0 lg:px-0">
        <div className="grid min-w-[46rem] grid-cols-4 gap-3">
          {Object.values(JobStatus).map((status) => {
            const cards = board.filter((job) => job.status === status);
            return (
              <section
                key={status}
                aria-labelledby={`column-${status}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setOver(status);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node))
                    setOver(null);
                }}
                onDrop={(event) => drop(event, status)}
                className={`flex min-h-64 flex-col rounded-lg border p-2 transition-colors duration-150 ${
                  over === status
                    ? "border-accent bg-accent-soft"
                    : "border-rule bg-surface/60"
                }`}
              >
                <h2
                  id={`column-${status}`}
                  className="flex items-center gap-2 px-1.5 pt-1 pb-2.5 text-sm font-semibold"
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full ${columnColor[status]}`}
                  />
                  {statusLabels[status]}
                  <span className={`ml-auto font-normal tabular-nums ${muted}`}>
                    {cards.length}
                  </span>
                </h2>
                <ul className="flex flex-1 flex-col gap-2">
                  {cards.map((job, i) => (
                    // A status change (drag, or the select's server action) is
                    // a Transition, so the card flies to its new column and the
                    // others close the gap. Classes in globals.css.
                    <ViewTransition key={job.id} name={`job-${job.id}`} share="flying" default="card">
                      <li
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData("text/plain", String(job.id));
                          event.dataTransfer.effectAllowed = "move";
                          setDragging(job.id);
                        }}
                        onDragEnd={() => setDragging(null)}
                        style={stagger(i)}
                        className={`${moved.has(job.id) ? "" : "settle"} cursor-grab rounded-md border border-rule bg-surface p-3 shadow-[0_1px_0_var(--rule)] transition-[opacity,box-shadow,border-color] duration-150 hover:border-rule-strong active:cursor-grabbing ${
                          dragging === job.id ? "opacity-40" : ""
                        }`}
                      >
                        <Link
                          href={`/jobs/${job.id}`}
                          draggable={false}
                          className={`block truncate rounded-sm font-semibold hover:text-accent ${focusRing}`}
                        >
                          {job.company}
                        </Link>
                        <p className={`truncate text-sm ${muted}`}>{job.role}</p>
                        <p className="mt-2 text-xs tabular-nums">
                          <span className={muted}>Applied {job.applied}</span>
                          {job.waitingDays !== null && (
                            <span className="mt-0.5 block font-medium text-waiting [font-variant-numeric:normal]">
                              {job.waitingDays} days, no answer
                            </span>
                          )}
                        </p>
                        <div className="mt-3">
                          <StatusForm
                            id={job.id}
                            status={job.status}
                            label={`Status for ${job.company}`}
                            onSubmit={() => markMoved(job.id, job.status)}
                          />
                        </div>
                      </li>
                    </ViewTransition>
                  ))}
                  {cards.length === 0 && (
                    <li
                      className={`grid flex-1 place-items-center rounded-md border border-dashed border-rule-strong p-4 text-center text-sm ${muted}`}
                    >
                      Drag a card here
                    </li>
                  )}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
