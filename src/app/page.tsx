import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/dal";
import { getProgress } from "@/lib/stages";
import { DemoButton } from "@/components/DemoButton";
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

      <footer className={`mt-24 border-t border-rule pt-6 text-sm ${muted}`}>
        Built by Alexander Jonasson.{" "}
        <a href="https://github.com/alexanderjonasson/job-tracker" className={link}>
          Source code on GitHub
        </a>
      </footer>
    </main>
  );
}
