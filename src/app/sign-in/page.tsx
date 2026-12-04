import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { DemoButton } from "@/components/DemoButton";
import { buttonSecondary, muted } from "@/lib/ui";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-sm px-5 py-14 sm:py-20">
      <h1 className="text-3xl font-bold tracking-tight">Sign in</h1>
      <p className={`mt-2 mb-8 ${muted}`}>Welcome back.</p>
      <AuthForm mode="sign-in" />
      <div className="mt-8 border-t border-rule pt-6">
        <p className={`mb-3 text-sm ${muted}`}>Just looking around?</p>
        <DemoButton className={`${buttonSecondary} w-full`}>Try the demo</DemoButton>
      </div>
    </main>
  );
}
