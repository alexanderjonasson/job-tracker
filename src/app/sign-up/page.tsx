import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-sm px-5 py-14 sm:py-20">
      <h1 className="text-3xl font-bold tracking-tight">Create account</h1>
      <p className={`mt-2 mb-8 ${muted}`}>Free, and your applications are only visible to you.</p>
      <AuthForm mode="sign-up" />
    </main>
  );
}
