import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { DemoButton } from "@/components/DemoButton";
import { isDemoMode } from "@/lib/demo";
import { card } from "@/lib/ui";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className={`${card} sm:p-8`}>
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Sign in</h1>
        <AuthForm mode="sign-in" />
        {isDemoMode() && <DemoButton className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-800" />}
      </div>
    </main>
  );
}
