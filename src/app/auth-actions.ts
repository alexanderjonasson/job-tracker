"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { randomBytes, randomUUID } from "node:crypto";
import { demoEmail, demoEmailRefused, demoJobs, isDemoEmail } from "@/lib/demo";
import { prisma } from "@/lib/prisma";

export type AuthFormState = { error: string; name?: string; email?: string } | null;

export async function signUp(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (isDemoEmail(email)) return { error: demoEmailRefused, name, email };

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

  try {
    await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) return { error: error.message, email };
    throw error;
  }

  redirect("/jobs");
}

// A fresh account with example applications. The password is random and
// never shown: the account lives as long as the session cookie, and is
// deleted after a day anyway.
export async function startDemo(): Promise<AuthFormState> {
  const { user } = await auth.api.signUpEmail({
    body: {
      name: "Demo User",
      email: demoEmail(randomUUID()),
      password: randomBytes(24).toString("base64url"),
    },
    headers: await headers(),
  });

  await prisma.$transaction(
    demoJobs(user.id, new Date()).map(({ statusChanges, ...job }) =>
      prisma.job.create({ data: { ...job, statusChanges: { create: statusChanges } } }),
    ),
  );

  redirect("/jobs");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
