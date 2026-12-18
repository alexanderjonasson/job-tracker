"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { JobStatus } from "@/generated/prisma/enums";
import { updateJobStatus } from "@/app/jobs/actions";
import { statusLabels } from "@/lib/status";
import { button, focusRing } from "@/lib/ui";

// Saves as soon as a new status is picked with the mouse or touch. Without JavaScript the select
// can't submit itself, so the Update button is shown instead.
export function StatusForm({
  id,
  status,
  label,
  onSubmit,
}: {
  id: number;
  status: JobStatus;
  label: string;
  // Called just before the new status is saved
  onSubmit?: () => void;
}) {
  return (
    <form action={updateJobStatus} onSubmit={onSubmit} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <StatusSelect id={id} status={status} label={label} />
      <noscript>
        <button type="submit" className={button("secondary", "sm")}>
          Update
        </button>
      </noscript>
    </form>
  );
}

// The job whose status was just saved from the keyboard. On the board the
// card then remounts in its new column, and its new select takes the focus
// back so a keyboard user isn't dropped at the top of the page.
let refocusJob: number | null = null;

// Keys that move a closed select to another option without opening it
const browsingKey = (key: string) => key.length === 1 || /^(Arrow|Home|End|Page)/.test(key);

function StatusSelect({ id, status, label }: { id: number; status: JobStatus; label: string }) {
  const { pending } = useFormStatus();
  const ref = useRef<HTMLSelectElement>(null);
  // Arrow keys step through the options one by one, and saving each step would
  // add statuses to the timeline that never happened. A keyboard choice is
  // saved on Enter or when focus leaves the select.
  const browsing = useRef(false);

  // A new status from the server, without rebuilding the select and losing focus
  useEffect(() => {
    if (!ref.current) return;
    ref.current.value = status;
    if (refocusJob === id) {
      refocusJob = null;
      ref.current.focus();
    }
  }, [id, status]);

  function save(select: HTMLSelectElement, byKeyboard: boolean) {
    browsing.current = false;
    if (select.value === status) return;
    if (byKeyboard) refocusJob = id;
    select.form?.requestSubmit();
  }

  function onKeyDown(event: KeyboardEvent<HTMLSelectElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      save(event.currentTarget, true);
    } else if (browsingKey(event.key)) {
      browsing.current = true;
    }
  }

  return (
    <select
      ref={ref}
      name="status"
      defaultValue={status}
      aria-label={label}
      aria-busy={pending}
      onKeyDown={onKeyDown}
      onChange={(event) => !browsing.current && save(event.currentTarget, false)}
      onBlur={(event) => browsing.current && save(event.currentTarget, false)}
      className={`rounded-md border border-rule-strong bg-surface px-2 py-1.5 text-sm transition-opacity hover:border-ink ${
        pending ? "cursor-progress opacity-60" : ""
      } ${focusRing}`}>
      {Object.values(JobStatus).map((value) => (
        <option key={value} value={value}>
          {statusLabels[value]}
        </option>
      ))}
    </select>
  );
}
