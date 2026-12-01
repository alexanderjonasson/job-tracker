import { JobStatus } from "@/generated/prisma/enums";

// Reads and checks what the forms send, before anything touches the database.
// Every function returns null when the input isn't valid.

export const maxTextLength = 200;

export type NewJob = {
  company: string;
  role: string;
  url: string | null;
};

function readText(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

export function isJobStatus(value: string): value is JobStatus {
  return Object.values(JobStatus).includes(value as JobStatus);
}

// Only http and https links, so a link like "javascript:..." is never saved
export function parseJobUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

export function parseJobId(formData: FormData): number | null {
  const id = Number(formData.get("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function parseNewJob(formData: FormData): NewJob | null {
  const company = readText(formData, "company");
  const role = readText(formData, "role");
  const urlText = readText(formData, "url");

  if (!company || !role) return null;
  if (company.length > maxTextLength || role.length > maxTextLength) {
    return null;
  }

  // The link is optional, but if there is one it must be a real web address
  const url = urlText ? parseJobUrl(urlText) : null;
  if (urlText && !url) return null;

  return { company, role, url };
}

export function parseStatusUpdate(
  formData: FormData,
): { id: number; status: JobStatus } | null {
  const id = parseJobId(formData);
  const status = readText(formData, "status");

  if (id === null || !isJobStatus(status)) return null;
  return { id, status };
}
