import Link from "next/link";
import { link, muted } from "@/lib/ui";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Not found</h1>
      <p className={`mt-2 ${muted}`}>That page or application doesn&apos;t exist.</p>
      <Link href="/jobs" className={`mt-6 inline-block ${link}`}>
        Back to your applications
      </Link>
    </main>
  );
}
