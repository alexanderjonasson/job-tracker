import { timingSafeEqual } from "node:crypto";

// Vercel Cron sends CRON_SECRET as a bearer token. Compared in constant time
// so the response time doesn't give the secret away one character at a time.
export function isCronRequest(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || !authorization) return false;
  const given = Buffer.from(authorization);
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
