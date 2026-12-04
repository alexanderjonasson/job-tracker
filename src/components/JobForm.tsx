"use client";

import { useActionState } from "react";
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

// Used both for adding an application and for editing one
export function JobForm({ action, jobId, defaults = {}, submitLabel, savedMessage }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" });
  const values = state.status === "error" ? state.values : defaults;

  return (
    // The key makes React rebuild the inputs after an error, so they show
    // what was typed instead of the old defaults
    <form key={state.status === "error" ? "error" : "ok"} action={formAction} className="space-y-4">
      {jobId !== undefined && <input type="hidden" name="id" value={jobId} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={label}>Company</span>
          <input
            name="company"
            required
            maxLength={200}
            defaultValue={values.company ?? ""}
            placeholder="e.g. Spotify"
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
            placeholder="e.g. Frontend Developer"
            className={input}
          />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>
            Link to the job ad <span className="font-normal text-gray-500">(optional)</span>
          </span>
          <input name="url" type="url" defaultValue={values.url ?? ""} placeholder="https://" className={input} />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>
            Notes <span className="font-normal text-gray-500">(optional)</span>
          </span>
          <textarea
            name="notes"
            rows={jobId === undefined ? 2 : 6}
            maxLength={5000}
            defaultValue={values.notes ?? ""}
            placeholder="Contact person, salary range, what to prepare for the interview..."
            className={input}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <p aria-live="polite" className="mr-auto text-sm">
          {state.status === "error" && <span className={errorText}>{state.error}</span>}
          {state.status === "saved" && !pending && (
            <span className="text-green-700 dark:text-green-400">{savedMessage}</span>
          )}
        </p>
        <button type="submit" disabled={pending} className={buttonPrimary}>
          {pending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
