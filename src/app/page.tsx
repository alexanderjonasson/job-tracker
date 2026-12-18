import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/dal";
import { SandboxBoard } from "@/components/SandboxBoard";
import { muted } from "@/lib/ui";

async function RedirectSignedIn() {
  if (await getSession()) redirect("/jobs");
  return null;
}

// The start page is the tool itself: a board a visitor can use straight
// away, across the whole window. The way to keep one is in the rail.
export default function Home() {
  return (
    <main className="w-full px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
      <Suspense>
        <RedirectSignedIn />
      </Suspense>

      <SandboxBoard>
        <div className="max-w-[60ch]">
          <h1 className="text-2xl font-bold tracking-[-0.02em] text-balance sm:text-3xl">
            Every job you&apos;ve applied for, and where it stands
          </h1>
          <p className={`mt-2 ${muted}`}>
            This board works. Drag a card or pick a new status and the numbers follow. Nothing here
            is saved.
          </p>
        </div>
      </SandboxBoard>
    </main>
  );
}
