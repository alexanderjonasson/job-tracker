import { JobStatus } from "@/generated/prisma/enums";

// Everything the forms and the URL send in is checked here before it gets
// near the database.

export const maxTextLength = 200;
export const maxNotesLength = 5000;
export const maxSearchLength = 100;

export type JobDetails = {
  company: string;
  role: string;
  url: string | null;
  notes: string | null;
};

export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

function readText(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

export function isJobStatus(value: string): value is JobStatus {
  return Object.values(JobStatus).includes(value as JobStatus);
}

// Only http and https, so "javascript:..." can't end up in an href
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

// Ids are Postgres integers: a larger number makes the query fail, and the
// visitor would get the error page instead of a 404
const maxId = 2 ** 31 - 1;

export function parseJobId(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const id = Number(value);
  return id > 0 && id <= maxId ? id : null;
}

export function parseJobDetails(formData: FormData): ParseResult<JobDetails> {
  const company = readText(formData, "company");
  const role = readText(formData, "role");
  const urlText = readText(formData, "url");
  const notes = readText(formData, "notes");

  if (!company || !role) {
    return { ok: false, error: "Company and role are both needed." };
  }
  if (company.length > maxTextLength || role.length > maxTextLength) {
    return {
      ok: false,
      error: `Company and role can be at most ${maxTextLength} characters.`,
    };
  }
  if (notes.length > maxNotesLength) {
    return {
      ok: false,
      error: `Notes can be at most ${maxNotesLength} characters.`,
    };
  }

  const url = urlText ? parseJobUrl(urlText) : null;
  if (urlText && !url) {
    return { ok: false, error: "The link has to start with http:// or https://." };
  }

  return { ok: true, value: { company, role, url, notes: notes || null } };
}

export function parseStatusUpdate(
  formData: FormData,
): { id: number; status: JobStatus } | null {
  const id = parseJobId(formData.get("id"));
  const status = readText(formData, "status");

  if (id === null || !isJobStatus(status)) return null;
  return { id, status };
}

// "followup" is not a status in the database, it's applications that have
// waited too long for an answer (see follow-up.ts)
export type StatusFilter = JobStatus | "followup" | null;

export type JobFilters = { status: StatusFilter; search: string };

export function parseFilters(params: {
  status?: string | string[];
  q?: string | string[];
}): JobFilters {
  const status = typeof params.status === "string" ? params.status : "";
  const search = typeof params.q === "string" ? params.q.trim() : "";

  return {
    status: isJobStatus(status) || status === "followup" ? status : null,
    search: search.slice(0, maxSearchLength),
  };
}
