"use client";

import { useActionState } from "react";
import { signInAsDemo } from "@/app/auth-actions";
import { buttonSecondary, errorText } from "@/lib/ui";

export function DemoButton({ className = "" }: { className?: string }) {
  const [state, formAction, pending] = useActionState(signInAsDemo, null);

  return (
    <form action={formAction} className={className}>
      <button type="submit" disabled={pending} className={`${buttonSecondary} w-full`}>
        {pending ? "Signing in..." : "Try the demo account"}
      </button>
      {state?.error && (
        <p role="alert" className={`mt-2 ${errorText}`}>
          {state.error}
        </p>
      )}
    </form>
  );
}
