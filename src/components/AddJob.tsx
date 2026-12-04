"use client";

import { useState } from "react";
import { createJob } from "@/app/jobs/actions";
import { buttonPrimary, buttonSecondary } from "@/lib/ui";
import { JobForm } from "./JobForm";

// The button sits in the page heading and the form opens under it. Meant to
// be placed in a two-column grid, so the form can span the full width.
export function AddJob({ startOpen }: { startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="add-job"
        onClick={() => setOpen(!open)}
        className={open ? buttonSecondary : buttonPrimary}>
        {open ? "Close" : "Add application"}
      </button>
      {open && (
        <section
          id="add-job"
          aria-label="Add application"
          className="settle col-span-2 mt-6 rounded-lg border border-rule bg-surface p-5 sm:p-7">
          <JobForm action={createJob} submitLabel="Add application" savedMessage="Added to your list." />
        </section>
      )}
    </>
  );
}
