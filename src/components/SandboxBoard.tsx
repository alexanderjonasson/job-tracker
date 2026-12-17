"use client";

import { type DragEvent, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { JobStatus } from "@/generated/prisma/enums";
import { demoApplications } from "@/lib/demo";
import { followUpAfterDays } from "@/lib/follow-up";
import { getStats } from "@/lib/stats";
import { statusLabels } from "@/lib/status";
import { focusRing, muted, stagger } from "@/lib/ui";

// The start page's board: the demo's eight applications, living only in this
// tab. It works like the real board, so a visitor tries the tool before
// deciding to keep a board of their own.

type SandboxJob = {
  company: string;
  role: string;
  daysAgo: number;
  status: JobStatus;
  // Every status it has had, so the counts work like the real ones
  statusChanges: { status: JobStatus }[];
};

const startingJobs: SandboxJob[] = demoApplications.map(({ company, role, daysAgo, history }) => ({
  company,
  role,
  daysAgo,
  status: history.at(-1)?.[0] ?? "APPLIED",
  statusChanges: [{ status: "APPLIED" }, ...history.map(([status]) => ({ status }))],
}));

const columnColor: Record<JobStatus, string> = {
  APPLIED: "bg-applied",
  INTERVIEW: "bg-interview",
  OFFER: "bg-offer",
  REJECTED: "bg-rejected",
};

// A view transition name per card, so the browser can fly it to its new column
const cardName = (company: string) => `card-${company.replace(/\W/g, "")}`;

const isWaiting = (job: SandboxJob) => job.status === "APPLIED" && job.daysAgo >= followUpAfterDays;

export function SandboxBoard() {
  const [jobs, setJobs] = useState(startingJobs);
  // Cards that have moved skip the opening animation when they remount
  const [moved, setMoved] = useState<ReadonlySet<string>>(new Set());
  // The card in flight is drawn above the cards it passes
  const [flying, setFlying] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<JobStatus | null>(null);
  const stats = getStats(jobs);

  function move(company: string, status: JobStatus, refocus: boolean) {
    const job = jobs.find((j) => j.company === company);
    if (!job || job.status === status) return;

    const update = () =>
      flushSync(() => {
        setJobs((current) =>
          current.map((j) =>
            j.company === company ? { ...j, status, statusChanges: [...j.statusChanges, { status }] } : j,
          ),
        );
        setMoved((current) => new Set(current).add(company));
        setFlying(company);
        setAnnouncement(`${company} moved to ${statusLabels[status]}.`);
      });

    // The card is a new element in its new column, so a keyboard user's focus
    // follows it there
    const done = () => refocus && document.getElementById(`${cardName(company)}-status`)?.focus();

    // The browser animates from the old layout to the new one. Without the
    // View Transitions API the card simply appears in its new column.
    if (document.startViewTransition) {
      document.startViewTransition(update).updateCallbackDone.then(done);
    } else {
      update();
      done();
    }
  }

  function drop(event: DragEvent, status: JobStatus) {
    event.preventDefault();
    setOver(null);
    move(event.dataTransfer.getData("text/plain"), status, false);
  }

  return (
    <>
      <dl aria-label="Your numbers so far" className="flex flex-wrap gap-x-8 gap-y-3">
        <Stat label="Sent" value={stats.total} />
        <Stat label="Answered" value={stats.answered} note={`${stats.responseRate}%`} />
        <Stat label="Interviews" value={stats.interviews} color="text-interview" />
        <Stat label="Offers" value={stats.offers} color="text-offer" />
      </dl>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      <div className="mt-8 -mx-5 snap-x snap-mandatory overflow-x-auto px-5 pb-3 sm:-mx-8 sm:px-8 lg:mx-0 lg:snap-none lg:px-0">
        <div className="grid min-w-[52rem] grid-cols-4 gap-3">
          {Object.values(JobStatus).map((status, column) => {
            const cards = jobs.filter((job) => job.status === status);
            return (
              <section
                key={status}
                aria-labelledby={`sandbox-${status}`}
                onDragOver={(event) => {
                  event.preventDefault();
                  setOver(status);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node)) setOver(null);
                }}
                onDrop={(event) => drop(event, status)}
                style={stagger(column)}
                className={`settle flex min-h-80 snap-start flex-col rounded-lg border p-2 transition-colors duration-150 ${
                  over === status ? "border-accent bg-accent-soft" : "border-rule bg-surface/60"
                }`}>
                <h2 id={`sandbox-${status}`} className="flex items-center gap-2 px-1.5 pt-1 pb-2.5 text-sm font-semibold">
                  <span aria-hidden="true" className={`size-2 rounded-full ${columnColor[status]}`} />
                  {statusLabels[status]}
                  {/* Read out as "Applied, 4 applications" rather than "Applied4" */}
                  <span aria-hidden="true" className={`ml-auto font-normal tabular-nums ${muted}`}>
                    {cards.length}
                  </span>
                  <span className="sr-only">
                    , {cards.length} {cards.length === 1 ? "application" : "applications"}
                  </span>
                </h2>
                <ul className="flex flex-1 flex-col gap-2">
                  {cards.map((job) => (
                    <li
                      key={job.company}
                      data-card={flying === job.company ? "flying" : ""}
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", job.company);
                        event.dataTransfer.effectAllowed = "move";
                        setDragging(job.company);
                      }}
                      onDragEnd={() => setDragging(null)}
                      // Dealt onto the board in the demo's order, column by column
                      style={{
                        ...stagger(4 + startingJobs.findIndex((j) => j.company === job.company)),
                        viewTransitionName: cardName(job.company),
                      }}
                      className={`${moved.has(job.company) ? "" : "deal"} cursor-grab rounded-md border border-rule bg-surface p-3 shadow-[0_1px_0_var(--rule)] transition-[opacity,border-color] duration-150 hover:border-rule-strong active:cursor-grabbing ${
                        dragging === job.company ? "opacity-40" : ""
                      }`}>
                      <p className="truncate font-semibold">{job.company}</p>
                      <p className={`truncate text-sm ${muted}`}>{job.role}</p>
                      <p className="mt-2 text-xs tabular-nums">
                        <span className={muted}>Applied {job.daysAgo} days ago</span>
                        {isWaiting(job) && (
                          <span className="mt-0.5 flex items-center gap-1.5 font-medium text-waiting">
                            <span aria-hidden="true" className="nudge size-1.5 rounded-full bg-waiting" />
                            Time to follow up
                          </span>
                        )}
                      </p>
                      <SandboxStatus
                        id={`${cardName(job.company)}-status`}
                        status={job.status}
                        label={`Status for ${job.company}`}
                        onPick={(status, byKeyboard) => move(job.company, status, byKeyboard)}
                      />
                    </li>
                  ))}
                  {cards.length === 0 && (
                    <li
                      className={`grid flex-1 place-items-center rounded-md border border-dashed border-rule-strong p-4 text-center text-sm ${muted}`}>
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

// Keys that move a closed select to another option without opening it
const browsingKey = (key: string) => key.length === 1 || /^(Arrow|Home|End|Page)/.test(key);

// Like the real board's select: a mouse pick moves the card at once, while
// arrow keys only browse and Enter or leaving the select makes the move
function SandboxStatus({
  id,
  status,
  label,
  onPick,
}: {
  id: string;
  status: JobStatus;
  label: string;
  onPick: (status: JobStatus, byKeyboard: boolean) => void;
}) {
  const browsing = useRef(false);

  function pick(select: HTMLSelectElement, byKeyboard: boolean) {
    browsing.current = false;
    if (select.value !== status) onPick(select.value as JobStatus, byKeyboard);
  }

  function onKeyDown(event: KeyboardEvent<HTMLSelectElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      pick(event.currentTarget, true);
    } else if (browsingKey(event.key)) {
      browsing.current = true;
    }
  }

  return (
    <select
      id={id}
      // Uncontrolled, so a browsed option stays until Enter; a move remounts
      // the card in its new column with the new status
      defaultValue={status}
      aria-label={label}
      onKeyDown={onKeyDown}
      onChange={(event) => !browsing.current && pick(event.currentTarget, false)}
      onBlur={(event) => browsing.current && pick(event.currentTarget, false)}
      className={`mt-3 rounded-md border border-rule-strong bg-surface px-2 py-1.5 text-sm hover:border-ink ${focusRing}`}>
      {Object.values(JobStatus).map((value) => (
        <option key={value} value={value}>
          {statusLabels[value]}
        </option>
      ))}
    </select>
  );
}

function Stat({ label, value, note, color = "" }: { label: string; value: number; note?: string; color?: string }) {
  return (
    <div>
      <dt className={`text-xs font-medium tracking-wide uppercase ${muted}`}>{label}</dt>
      <dd className={`text-3xl font-bold tabular-nums ${color}`}>
        <CountTo value={value} />
        {note && <span className={`ml-1.5 text-base font-medium ${muted}`}>{note}</span>}
      </dd>
    </div>
  );
}

// Counts from the old number to the new one, so a change is easy to see
function CountTo({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    const start = from.current;
    from.current = value;
    const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const began = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = instant ? 1 : Math.min((now - began) / 450, 1);
      setShown(Math.round(start + (value - start) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return shown;
}
