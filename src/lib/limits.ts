// Signing in and up are server actions, past Better Auth's own rate limit, so
// attempts are counted here. In the database, since memory is lost between
// serverless calls. Each attempt is saved before it is counted: the other way
// around, many requests sent at the same moment could all pass.
import "server-only";
import { prisma } from "./prisma";

const MAX_FAILED_SIGN_INS = 5;
const SIGN_IN_WINDOW_MS = 15 * 60_000;

// Sign-ups and demos together, from one address
const MAX_ACCOUNTS = 5;
const ACCOUNT_WINDOW_MS = 60 * 60_000;

// Counts the attempt as failed until clearFailedSignIns says otherwise. Per
// email and not per address: guessing from many addresses is stopped too, at
// the cost that someone can lock an account for a while.
export async function reserveSignInAttempt(email: string): Promise<boolean> {
  const windowStart = new Date(Date.now() - SIGN_IN_WINDOW_MS);
  const [, attempt] = await prisma.$transaction([
    prisma.signInFailure.deleteMany({ where: { createdAt: { lte: windowStart } } }),
    prisma.signInFailure.create({ data: { email } }),
  ]);
  const attempts = await prisma.signInFailure.count({ where: { email, createdAt: { gt: windowStart } } });
  if (attempts <= MAX_FAILED_SIGN_INS) return true;

  // A refused attempt doesn't count, or trying again would extend the wait
  await prisma.signInFailure.deleteMany({ where: { id: attempt.id } });
  return false;
}

export async function clearFailedSignIns(email: string) {
  await prisma.signInFailure.deleteMany({ where: { email } });
}

export async function reserveNewAccount(headers: Headers): Promise<boolean> {
  // Vercel replaces any x-forwarded-for the client sends, so it can be trusted there.
  // shortcut: with Docker and no proxy in front the client can make it up; set it in the proxy if hosted that way
  const ip = headers.get("x-forwarded-for")?.split(",")[0].trim();
  if (!ip) return true;

  const windowStart = new Date(Date.now() - ACCOUNT_WINDOW_MS);
  const [, attempt] = await prisma.$transaction([
    prisma.accountCreation.deleteMany({ where: { createdAt: { lte: windowStart } } }),
    prisma.accountCreation.create({ data: { ip } }),
  ]);
  const accounts = await prisma.accountCreation.count({ where: { ip, createdAt: { gt: windowStart } } });
  if (accounts <= MAX_ACCOUNTS) return true;

  await prisma.accountCreation.deleteMany({ where: { id: attempt.id } });
  return false;
}
