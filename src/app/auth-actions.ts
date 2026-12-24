"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { randomBytes, randomUUID } from "node:crypto";
import { demoEmail, demoEmailRefused, demoJobs, isDemoEmail } from "@/lib/demo";
import { clearFailedSignIns, reserveNewAccount, reserveSignInAttempt } from "@/lib/limits";
import { prisma } from "@/lib/prisma";

export type AuthFormState = { error: string; name?: string; email?: string } | null;

const TOO_MANY_ACCOUNTS = "Too many new accounts from your network. Try again in an hour.";

export async function signUp(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (isDemoEmail(email)) return { error: demoEmailRefused, name, email };
  if (!(await reserveNewAccount(await headers()))) return { error: TOO_MANY_ACCOUNTS, name, email };

  try {
    await auth.api.signUpEmail({
      body: { name, email, password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) return { error: error.message, name, email };
    throw error;
  }

  redirect("/jobs");
}

export async function signIn(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // Better Auth ignores upper and lower case in the address, so the count must too.
  // No real address is longer than 254 characters.
  const account = email.toLowerCase().slice(0, 254);
  if (!(await reserveSignInAttempt(account))) {
    return { error: "Too many failed sign-ins. Try again in 15 minutes.", email };
  }

  try {
    await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) return { error: error.message, email };
    throw error;
  }

  await clearFailedSignIns(account);
  redirect("/jobs");
}

// A fresh account with example applications. The password is random and
// never shown: the account lives as long as the session cookie, and is
// deleted after a day anyway.
export async function startDemo(): Promise<AuthFormState> {
  if (!(await reserveNewAccount(await headers()))) return { error: TOO_MANY_ACCOUNTS };

  let userId: string;
  try {
    const { user } = await auth.api.signUpEmail({
      body: {
        name: "Demo User",
        email: demoEmail(randomUUID()),
        password: randomBytes(24).toString("base64url"),
      },
      headers: await headers(),
    });
    userId = user.id;
  } catch (error) {
    if (error instanceof APIError) return { error: "The demo couldn't start. Try again in a moment." };
    throw error;
  }

  await prisma.$transaction(
    demoJobs(userId, new Date()).map(({ statusChanges, ...job }) =>
      prisma.job.create({ data: { ...job, statusChanges: { create: statusChanges } } }),
    ),
  );

  redirect("/jobs");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
