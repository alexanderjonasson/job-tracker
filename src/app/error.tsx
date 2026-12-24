"use client";

import Link from "next/link";
import { button, muted } from "@/lib/ui";

// Shown when a page throws, for example when the database can't be reached.
// retry() asks the server for the page again; reset() would only redraw the
// same failed answer.
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-24">
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className={`mt-3 ${muted}`}>The page couldn&apos;t be loaded. Nothing you saved is lost. Try again in a moment.</p>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={() => retry()} className={button("primary")}>
          Try again
        </button>
        <Link href="/jobs" className={button("secondary")}>
          Back to your applications
        </Link>
      </div>
    </main>
  );
}
