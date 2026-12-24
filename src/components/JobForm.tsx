"use client";

import { useActionState, useEffect, useRef } from "react";
import type { JobFormState } from "@/app/jobs/actions";
import type { JobDetails } from "@/lib/job-input";
import { buttonPrimary, errorText, input, label } from "@/lib/ui";

type Props = {
  action: (prev: JobFormState, formData: FormData) => Promise<JobFormState>;
  jobId?: number;
  defaults?: Partial<JobDetails>;
  submitLabel: string;
  savedMessage: string;
};

const optional = <span className="font-normal text-muted">(optional)</span>;

// Used both for adding an application and for editing one
export function JobForm({ action, jobId, defaults = {}, submitLabel, savedMessage }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" });
  const values = state.status === "error" ? state.values : defaults;
  const isNew = jobId === undefined;
  const messageRef = useRef<HTMLParagraphElement>(null);

  // The rebuilt form below has lost the focus, so it goes to the error
  useEffect(() => {
    if (state.status === "error") messageRef.current?.focus();
  }, [state]);

  return (
    // A new key after an error rebuilds the inputs with what was typed
    <form key={state.status === "error" ? "error" : "ok"} action={formAction} className="space-y-5">
      {!isNew && <input type="hidden" name="id" value={jobId} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Company</span>
          <input
            name="company"
            required
            maxLength={200}
            defaultValue={values.company ?? ""}
            placeholder="Spotify"
            className={input}
          />
        </label>
        <label className="block">
          <span className={label}>Role</span>
          <input
            name="role"
            required
            maxLength={200}
            defaultValue={values.role ?? ""}
            placeholder="Frontend Developer"
            className={input}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>Link to the job ad {optional}</span>
          <input name="url" type="url" defaultValue={values.url ?? ""} placeholder="https://" className={input} />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>Notes {optional}</span>
          <textarea
            name="notes"
            rows={isNew ? 2 : 7}
            maxLength={5000}
            defaultValue={values.notes ?? ""}
            placeholder="Who you talked to, the salary range, what to prepare"
            className={`${input} leading-relaxed`}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={buttonPrimary}>
          {pending ? "Saving..." : submitLabel}
        </button>
        <p ref={messageRef} tabIndex={-1} aria-live="polite" className="text-sm">
          {state.status === "error" && <span className={errorText}>{state.error}</span>}
          {state.status === "saved" && !pending && <span className="text-accent">{savedMessage}</span>}
        </p>
      </div>
    </form>
  );
}
