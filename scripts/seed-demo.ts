// Gives the demo account a realistic set of applications. Removes the demo
// account's own data first, and never touches other users.
//
// Usage: npm run seed:demo
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import type { JobStatus } from "../src/generated/prisma/enums";
import { prisma } from "../src/lib/prisma";
import { DEMO_EMAIL, DEMO_PASSWORD } from "../src/lib/demo";

const day = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * day);

// [company, role, days since applied, history as [status, days after applying], notes]
const applications: [string, string, number, [JobStatus, number][], string?][] = [
  ["Northwind Systems", "Frontend Developer", 3, []],
  ["Lumen Health", "Junior Full-stack Developer", 9, []],
  ["Fjord Logistics", "React Developer", 18, [], "Applied through their careers page. Recruiter: Maria."],
  ["Brightpath", "Fullstack Developer (TypeScript)", 24, []],
  ["Kestrel Games", "Web Developer", 21, [["INTERVIEW", 6]], "Interview on Thursday. Read up on their design system."],
  ["Oakline Bank", "Junior Developer", 35, [["INTERVIEW", 8], ["REJECTED", 20]], "Got as far as the technical interview. Feedback: practise SQL."],
  ["Polar Studio", "Frontend Developer", 30, [["REJECTED", 12]]],
  ["Granite Software", "Next.js Developer", 40, [["INTERVIEW", 7], ["OFFER", 25]], "Offer received. Answer by Friday."],
];

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (existing) await prisma.user.delete({ where: { id: existing.id } });

  const userId = randomUUID();
  await prisma.user.create({
    data: {
      id: userId,
      name: "Demo User",
      email: DEMO_EMAIL,
      emailVerified: true,
      accounts: {
        create: {
          id: randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: await hashPassword(DEMO_PASSWORD),
        },
      },
    },
  });

  for (const [company, role, applied, history, notes] of applications) {
    const lastStatus = history.at(-1)?.[0] ?? "APPLIED";
    await prisma.job.create({
      data: {
        company,
        role,
        notes,
        userId,
        status: lastStatus,
        appliedAt: daysAgo(applied),
        statusChanges: {
          create: [
            { status: "APPLIED", changedAt: daysAgo(applied) },
            ...history.map(([status, after]) => ({ status, changedAt: daysAgo(applied - after) })),
          ],
        },
      },
    });
  }

  console.log(`The demo account has ${applications.length} applications.`);
  await prisma.$disconnect();
}

main();
