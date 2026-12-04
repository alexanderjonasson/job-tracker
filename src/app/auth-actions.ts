"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { DEMO_EMAIL, DEMO_PASSWORD, isDemoMode } from "@/lib/demo";

export type AuthFormState = { error: string; name?: string; email?: string } | null;

export async function signUp(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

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

export async function signInAsDemo(): Promise<AuthFormState> {
  if (!isDemoMode()) return { error: "The demo account is only on the hosted demo." };

  try {
    await auth.api.signInEmail({
      body: { email: DEMO_EMAIL, password: DEMO_PASSWORD },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) {
      return { error: "The demo account isn't set up yet. Try again later." };
    }
    throw error;
  }

  redirect("/jobs");
}

export async function signOut() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
