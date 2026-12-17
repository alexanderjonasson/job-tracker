import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/dal";
import { DemoButton } from "@/components/DemoButton";
import { SandboxBoard } from "@/components/SandboxBoard";
import { button, link, muted, pageWidth } from "@/lib/ui";

async function RedirectSignedIn() {
  if (await getSession()) redirect("/jobs");
  return null;
}

// The start page is the tool itself: a board a visitor can use straight
// away, with the sign-up offered once they've seen what they'd get
export default function Home() {
  return (
    <main className={`${pageWidth} py-10 sm:py-14`}>
      <Suspense>
        <RedirectSignedIn />
      </Suspense>

      <div className="mb-8 max-w-[60ch]">
        <h1 className="text-2xl font-bold tracking-[-0.02em] text-balance sm:text-3xl">
          Every job you&apos;ve applied for, and where it stands
        </h1>
        <p className={`mt-2 ${muted}`}>
          This board works. Drag a card or pick a new status and the numbers follow. Nothing here is
          saved.
        </p>
      </div>

      <SandboxBoard />

      <section
        aria-labelledby="keep"
        className="mt-10 flex flex-col gap-5 rounded-lg bg-accent-soft p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex-1">
          <h2 id="keep" className="font-semibold">
            Keep a board of your own
          </h2>
          <p className={`mt-1 text-sm ${muted}`}>
            The demo account saves your changes for a day. An account keeps them, with notes, links
            and a list you can search.
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-3">
          <DemoButton className={button("primary", "lg")}>Try the demo</DemoButton>
          <Link href="/sign-up" className={button("secondary", "lg")}>
            Create an account
          </Link>
        </div>
      </section>

      <p className={`mt-8 text-sm ${muted}`}>
        <a href="https://github.com/alexanderjonasson/job-tracker" className={link}>
          Source on GitHub
        </a>
      </p>
    </main>
  );
}
