// Applications saved before accounts existed belong to a placeholder user
// (see the accounts migration). This moves them to a real account.
//
// Usage: npm run claim-jobs -- you@example.com
import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: npm run claim-jobs -- you@example.com");
    process.exit(1);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`No account with the email ${email}. Create one in the app first.`);
    process.exit(1);
  }

  const { count } = await prisma.job.updateMany({
    where: { userId: "unclaimed" },
    data: { userId: user.id },
  });
  await prisma.user.deleteMany({ where: { id: "unclaimed" } });

  console.log(`Moved ${count} applications to ${email}.`);
  await prisma.$disconnect();
}

main();
