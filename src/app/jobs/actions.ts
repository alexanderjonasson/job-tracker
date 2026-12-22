"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import {
  type JobDetails,
  parseJobDetails,
  parseJobId,
  parseStatusUpdate,
} from "@/lib/job-input";

// On error the typed values go back to the form, since React empties a form
// once its action has run
export type JobFormState =
  | { status: "idle" }
  | { status: "saved" }
  | { status: "error"; error: string; values: Partial<JobDetails> };

function typedValues(formData: FormData): Partial<JobDetails> {
  const read = (name: string) => String(formData.get(name) ?? "");
  return {
    company: read("company"),
    role: read("role"),
    url: read("url"),
    notes: read("notes"),
  };
}

export async function createJob(
  _prev: JobFormState,
  formData: FormData,
): Promise<JobFormState> {
  const user = await requireUser();
  const result = parseJobDetails(formData);
  if (!result.ok) {
    return { status: "error", error: result.error, values: typedValues(formData) };
  }

  await prisma.job.create({
    data: {
      ...result.value,
      userId: user.id,
      statusChanges: { create: { status: "APPLIED" } },
    },
  });

  refresh();
  return { status: "saved" };
}

export async function updateJob(
  _prev: JobFormState,
  formData: FormData,
): Promise<JobFormState> {
  const user = await requireUser();
  const id = parseJobId(formData.get("id"));
  const result = parseJobDetails(formData);
  if (id === null) redirect("/jobs");
  if (!result.ok) {
    return { status: "error", error: result.error, values: typedValues(formData) };
  }

  // Filtering on the user id as well means someone else's id changes nothing
  const { count } = await prisma.job.updateMany({
    where: { id, userId: user.id },
    data: result.value,
  });
  if (count === 0) redirect("/jobs");

  refresh();
  return { status: "saved" };
}

export async function updateJobStatus(formData: FormData) {
  const user = await requireUser();
  const update = parseStatusUpdate(formData);
  if (!update) return;

  await prisma.$transaction(async (tx) => {
    // Only matches if the status actually changes, so pressing "Update"
    // twice doesn't add the same step to the timeline twice
    const { count } = await tx.job.updateMany({
      where: { id: update.id, userId: user.id, status: { not: update.status } },
      data: { status: update.status },
    });
    if (count === 1) {
      await tx.statusChange.create({
        data: { jobId: update.id, status: update.status },
      });
    }
  });

  refresh();
}

// Takes back the latest status, as if it was never set: a mistaken drag should not
// count as an interview for ever. The form sends the status it wants to take back, so
// pressing twice, or from an old page, can't remove a step the user didn't mean.
export async function undoStatus(formData: FormData) {
  const user = await requireUser();
  const undo = parseStatusUpdate(formData);
  if (!undo) return;

  await prisma.$transaction(async (tx) => {
    const [latest, before] = await tx.statusChange.findMany({
      where: { jobId: undo.id, job: { userId: user.id } },
      orderBy: [{ changedAt: "desc" }, { id: "desc" }],
      take: 2,
    });
    // The first step, "Applied", stays
    if (!before || latest.status !== undo.status) return;

    const { count } = await tx.job.updateMany({
      where: { id: undo.id, userId: user.id, status: undo.status },
      data: { status: before.status },
    });
    if (count === 1) await tx.statusChange.delete({ where: { id: latest.id } });
  });

  refresh();
}

export async function deleteJob(formData: FormData) {
  const user = await requireUser();
  const id = parseJobId(formData.get("id"));
  if (id === null) return;

  await prisma.job.deleteMany({ where: { id, userId: user.id } });

  if (formData.get("from") === "details") redirect("/jobs");
  refresh();
}
