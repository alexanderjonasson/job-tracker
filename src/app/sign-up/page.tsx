import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { card } from "@/lib/ui";

export const metadata: Metadata = { title: "Create account" };

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className={`${card} sm:p-8`}>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Create account</h1>
        <AuthForm mode="sign-up" />
      </div>
    </main>
  );
}
