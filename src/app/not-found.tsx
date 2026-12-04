import Link from "next/link";
import { link, muted } from "@/lib/ui";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-md px-5 py-24">
      <h1 className="text-3xl font-bold tracking-tight">Not found</h1>
      <p className={`mt-3 ${muted}`}>That page or application doesn&apos;t exist, or it belongs to someone else.</p>
      <Link href="/jobs" className={`mt-6 inline-block ${link}`}>
        Back to your applications
      </Link>
    </main>
  );
}
