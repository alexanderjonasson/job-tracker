"use server";

import { refresh } from "next/cache";
import { prisma } from "@/lib/prisma";
import { parseJobId, parseNewJob, parseStatusUpdate } from "@/lib/job-input";

export async function createJob(formData: FormData) {
  const job = parseNewJob(formData);
  if (!job) return;

  await prisma.job.create({ data: job });

  refresh();
}

export async function updateJobStatus(formData: FormData) {
  const update = parseStatusUpdate(formData);
  if (!update) return;

  // updateMany doesn't throw if the job was deleted in another tab
  await prisma.job.updateMany({
    where: { id: update.id },
    data: { status: update.status },
  });

  refresh();
}

export async function deleteJob(formData: FormData) {
  const id = parseJobId(formData);
  if (id === null) return;

  await prisma.job.deleteMany({ where: { id } });

  refresh();
}
