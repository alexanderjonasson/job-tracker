import { prisma } from "@/lib/prisma";
import { isCronRequest } from "@/lib/cron";
import { DEMO_EMAIL_DOMAIN, demoExpiryCutoff } from "@/lib/demo";

// Called once a day by Vercel Cron (see vercel.json), which sends
// CRON_SECRET as a bearer token. Applications go with their user (cascade).
export async function GET(request: Request) {
  if (!isCronRequest(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { count } = await prisma.user.deleteMany({
    where: {
      email: { endsWith: `@${DEMO_EMAIL_DOMAIN}` },
      createdAt: { lt: demoExpiryCutoff(new Date()) },
    },
  });

  return Response.json({ deletedUsers: count });
}
