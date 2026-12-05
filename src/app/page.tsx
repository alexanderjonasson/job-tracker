import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/dal";
import { getProgress } from "@/lib/stages";
import { DemoButton } from "@/components/DemoButton";
import { Funnel } from "@/components/Funnel";
import { ProgressLabel, StageTrack } from "@/components/StageTrack";
import { button, link, muted, pageWidth, stagger } from "@/lib/ui";

async function RedirectSignedIn() {
  if (await getSession()) redirect("/jobs");
  return null;
}

// A few rows of what the list looks like, drawn with the app's own pieces
const preview = [
  { company: "Granite Software", role: "Next.js Developer", status: "OFFER", history: ["INTERVIEW", "OFFER"], when: "Offer on 29 Nov" },
  { company: "Kestrel Games", role: "Web Developer", status: "INTERVIEW", history: ["INTERVIEW"], when: "Interview on 19 Nov" },
  { company: "Fjord Logistics", role: "React Developer", status: "APPLIED", history: [], when: "18 days without an answer", waiting: true },
  { company: "Oakline Bank", role: "Junior Developer", status: "REJECTED", history: ["INTERVIEW", "REJECTED"], when: "Rejected on 19 Nov" },
] as const;

export default function Home() {
  return (
    <main className={`${pageWidth} py-14 sm:py-24`}>
      <Suspense>
        <RedirectSignedIn />
      </Suspense>

      <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h1 style={stagger(0)} className="settle max-w-[14ch] text-[2.75rem] leading-[1.05] font-bold tracking-[-0.03em] text-balance sm:text-6xl">
            Know where every application stands
          </h1>
          <p style={stagger(1)} className={`settle mt-6 max-w-[46ch] text-lg leading-relaxed ${muted}`}>
            Log each job you apply for, move it along as you hear back, and see which companies
            have gone quiet long enough for a follow-up email.
          </p>
          <div style={stagger(2)} className="settle mt-9 flex flex-wrap gap-3">
            <DemoButton className={button("primary", "lg")}>Try the demo</DemoButton>
            <Link href="/sign-up" className={button("secondary", "lg")}>
              Create an account
            </Link>
          </div>
          <p style={stagger(3)} className={`settle mt-4 text-sm ${muted}`}>
            The demo opens with eight example applications. No sign-up needed.
          </p>
        </div>

        <figure aria-label="An example of the application list" className="border-y border-rule">
          <ul className="divide-y divide-rule">
            {preview.map((row, i) => {
              const progress = getProgress({
                status: row.status,
                statusChanges: [{ status: "APPLIED" }, ...row.history.map((status) => ({ status }))],
              });
              return (
                <li key={row.company} style={stagger(i + 3)} className="settle grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{row.company}</p>
                    <p className={`truncate text-sm ${muted}`}>{row.role}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <StageTrack progress={progress} drawAfter={420 + i * 110} />
                    <ProgressLabel progress={progress} />
                  </div>
                  <p
                    className={`col-span-2 text-sm ${"waiting" in row ? "font-medium text-waiting" : muted}`}>
                    {row.when}
                  </p>
                </li>
              );
            })}
          </ul>
        </figure>
      </div>

      <section aria-labelledby="spreadsheet" className="mt-28">
        <h2 id="spreadsheet" className="text-3xl font-bold tracking-[-0.02em]">
          What a spreadsheet won&apos;t do
        </h2>
        <div className="mt-10 grid gap-12 md:grid-cols-3 md:gap-0 md:divide-x md:divide-rule">
          <div className="md:pr-8">
            <h3 className="font-semibold">Tell you who to chase</h3>
            <p className={`mt-2 text-sm leading-relaxed ${muted}`}>
              Anything that has gone two weeks without an answer is flagged, so you know when a
              follow-up email is due.
            </p>
            <ul className="mt-6 space-y-2 text-sm" aria-label="Example of flagged applications">
              {[
                ["Fjord Logistics", 18],
                ["Northwind Media", 15],
              ].map(([company, days]) => (
                <li key={company} className="flex justify-between gap-4 rounded-md bg-waiting-soft px-3 py-2">
                  <span className="font-medium">{company}</span>
                  <span className="font-medium text-waiting tabular-nums">{days} days quiet</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:px-8">
            <h3 className="font-semibold">Count what really happened</h3>
            <p className={`mt-2 text-sm leading-relaxed ${muted}`}>
              Every status change is kept, so an interview that ended in a rejection still counts as
              an interview.
            </p>
            <div className="mt-6">
              <Funnel stats={{ total: 24, answered: 11, responseRate: 46, interviews: 5, offers: 1 }} />
            </div>
          </div>

          <div className="md:pl-8">
            <h3 className="font-semibold">Move with you</h3>
            <p className={`mt-2 text-sm leading-relaxed ${muted}`}>
              Drag cards along the board as you hear back, or filter the list by status and search
              your notes.
            </p>
            {/* A tiny board, one card halfway to the next column */}
            <div aria-hidden="true" className="mt-6 grid grid-cols-4 gap-2">
              {[
                ["bg-applied", 3],
                ["bg-interview", 2],
                ["bg-offer", 1],
                ["bg-rejected", 2],
              ].map(([color, count], column) => (
                <div key={column} className="space-y-1.5 rounded-md bg-rule/50 p-1.5">
                  <div className={`h-1 w-6 rounded-full ${color}`} />
                  {Array.from({ length: Number(count) }, (_, i) => (
                    <div
                      key={i}
                      className={`h-6 rounded border border-rule bg-surface ${
                        column === 1 && i === 0 ? "translate-x-3 rotate-3 shadow-md" : ""
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <footer className={`mt-24 border-t border-rule pt-6 text-sm ${muted}`}>
        Built by Alexander Jonasson.{" "}
        <a href="https://github.com/alexanderjonasson/job-tracker" className={link}>
          Source code on GitHub
        </a>
      </footer>
    </main>
  );
}
