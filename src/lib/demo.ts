import type { JobStatus } from "@/generated/prisma/enums";

// "Try the demo" gives every visitor their own throwaway account with
// example applications, instead of one shared login that everyone edits at
// once. /api/cron/clean-demo deletes them after a day.

export const DEMO_EMAIL_DOMAIN = "demo.example.com";
export const DEMO_LIFETIME_HOURS = 24;

export const demoEmailRefused = "That address is kept for demo accounts. Use your own email.";

export function demoEmail(id: string): string {
  return `demo-${id}@${DEMO_EMAIL_DOMAIN}`;
}

// Better Auth stores emails in lower case, so a sign-up in any case lands here
export function isDemoEmail(email: string): boolean {
  return email.toLowerCase().endsWith(`@${DEMO_EMAIL_DOMAIN}`);
}

export function demoExpiryCutoff(now: Date): Date {
  return new Date(now.getTime() - DEMO_LIFETIME_HOURS * 60 * 60 * 1000);
}

type DemoApplication = {
  company: string;
  role: string;
  daysAgo: number;
  // Later statuses, as [status, days after applying]
  history: [JobStatus, number][];
  url?: string;
  notes?: string;
};

export const demoApplications: DemoApplication[] = [
  { company: "Northwind Systems", role: "Frontend Developer", daysAgo: 3, history: [] },
  { company: "Lumen Health", role: "Junior Full-stack Developer", daysAgo: 9, history: [] },
  {
    company: "Fjord Logistics",
    role: "React Developer",
    daysAgo: 18,
    history: [],
    notes: "Applied through their careers page. Recruiter: Maria.",
  },
  { company: "Brightpath", role: "Full-stack Developer (TypeScript)", daysAgo: 24, history: [] },
  {
    company: "Kestrel Games",
    role: "Web Developer",
    daysAgo: 21,
    history: [["INTERVIEW", 6]],
    notes: "Second interview on Thursday. Read up on their design system first.",
  },
  {
    company: "Oakline Bank",
    role: "Junior Developer",
    daysAgo: 35,
    history: [
      ["INTERVIEW", 8],
      ["REJECTED", 20],
    ],
    notes: "Got as far as the technical interview. Feedback: practise SQL joins.",
  },
  { company: "Polar Studio", role: "Frontend Developer", daysAgo: 30, history: [["REJECTED", 12]] },
  {
    company: "Granite Software",
    role: "Next.js Developer",
    daysAgo: 40,
    history: [
      ["INTERVIEW", 7],
      ["OFFER", 25],
    ],
    notes: "Offer received. Answer by Friday.",
  },
];

// The rows for one demo user, with dates counted back from `now`
export function demoJobs(userId: string, now: Date) {
  const daysBefore = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  return demoApplications.map(({ company, role, daysAgo, history, url, notes }) => ({
    company,
    role,
    url: url ?? null,
    notes: notes ?? null,
    userId,
    status: history.at(-1)?.[0] ?? ("APPLIED" as JobStatus),
    appliedAt: daysBefore(daysAgo),
    statusChanges: [
      { status: "APPLIED" as JobStatus, changedAt: daysBefore(daysAgo) },
      ...history.map(([status, after]) => ({ status, changedAt: daysBefore(daysAgo - after) })),
    ],
  }));
}
