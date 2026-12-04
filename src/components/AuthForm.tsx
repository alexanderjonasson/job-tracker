"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn, signUp } from "@/app/auth-actions";
import { buttonPrimary, errorText, input, label, link, muted } from "@/lib/ui";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const isSignUp = mode === "sign-up";
  const [state, formAction, pending] = useActionState(isSignUp ? signUp : signIn, null);

  return (
    <form action={formAction} className="space-y-5">
      {isSignUp && (
        <label className="block">
          <span className={label}>Name</span>
          <input name="name" required defaultValue={state?.name} autoComplete="name" className={input} />
        </label>
      )}
      <label className="block">
        <span className={label}>Email</span>
        <input name="email" type="email" required defaultValue={state?.email} autoComplete="email" className={input} />
      </label>
      <label className="block">
        <span className={label}>Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={isSignUp ? 8 : undefined}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          aria-describedby={isSignUp ? "password-hint" : undefined}
          className={input}
        />
        {isSignUp && (
          <span id="password-hint" className={`mt-1.5 block text-sm ${muted}`}>
            At least 8 characters
          </span>
        )}
      </label>

      {state?.error && (
        <p role="alert" className={errorText}>
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={`${buttonPrimary} w-full`}>
        {isSignUp ?
          pending ? "Creating account..." : "Create account"
        : pending ? "Signing in..." : "Sign in"}
      </button>

      <p className={`text-sm ${muted}`}>
        {isSignUp ? "Already have an account? " : "No account yet? "}
        <Link href={isSignUp ? "/sign-in" : "/sign-up"} className={link}>
          {isSignUp ? "Sign in" : "Create one"}
        </Link>
      </p>
    </form>
  );
}
