"use client";

import { useActionState } from "react";
import { startDemo } from "@/app/auth-actions";
import { errorText } from "@/lib/ui";

export function DemoButton({ className, children }: { className: string; children: React.ReactNode }) {
  const [state, formAction, pending] = useActionState(startDemo, null);

  return (
    <form action={formAction}>
      <button type="submit" disabled={pending} className={className}>
        {pending ? "Setting up your demo..." : children}
      </button>
      {state?.error && (
        <p role="alert" className={`mt-2 ${errorText}`}>
          {state.error}
        </p>
      )}
    </form>
  );
}
