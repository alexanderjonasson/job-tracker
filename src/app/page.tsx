import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/dal";
import { isDemoMode } from "@/lib/demo";
import { DemoButton } from "@/components/DemoButton";
import { buttonPrimary, buttonSecondary, card, muted } from "@/lib/ui";

async function RedirectSignedIn() {
  if (await getSession()) redirect("/jobs");
  return null;
}

const features = [
  ["Every application in one list", "Company, role, the link to the ad and your own notes."],
  ["A timeline per application", "See when you applied, got the interview and heard back."],
  ["Knows when to follow up", "Applications without an answer after two weeks are flagged."],
  ["Your numbers", "Response rate, interviews and offers, counted from the history."],
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-14 sm:py-20">
      <Suspense>
        <RedirectSignedIn />
      </Suspense>

      <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-5xl">
        Keep track of your job search
      </h1>
      <p className={`mt-4 max-w-xl text-lg ${muted}`}>
        Every application in one place, with a timeline of what happened
        and a nudge when it is time to follow up.
      </p>

      <div className="mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
        <Link href="/sign-up" className={`${buttonPrimary} sm:flex-1`}>
          Create a free account
        </Link>
        <Link href="/sign-in" className={`${buttonSecondary} sm:flex-1`}>
          Sign in
        </Link>
      </div>
      {isDemoMode() && <DemoButton className="mt-3 max-w-md" />}

      <ul className="mt-14 grid gap-4 sm:grid-cols-2">
        {features.map(([title, text]) => (
          <li key={title} className={card}>
            <h2 className="font-semibold">{title}</h2>
            <p className={`mt-1 text-sm ${muted}`}>{text}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
