import Link from "next/link";
import { getSession } from "@/lib/dal";
import { isDemoEmail } from "@/lib/demo";
import { signOut } from "@/app/auth-actions";
import { button, focusRing, link, muted } from "@/lib/ui";
import { DemoButton } from "./DemoButton";
import { ThemeToggle } from "./ThemeToggle";

// The mark: three stops on a road, the last one reached when the logo is pointed at
function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 12" className="mark h-3 w-7">
      <path d="M3 6h22" stroke="currentColor" strokeWidth="1.5" className="text-rule-strong" />
      <circle cx="3" cy="6" r="3" className="fill-accent" />
      <circle cx="14" cy="6" r="3" className="fill-accent" />
      <circle cx="25" cy="6" r="2.25" stroke="currentColor" strokeWidth="1.5" className="mark-end text-accent" />
    </svg>
  );
}

// A link in the rail: an accent bar slides in beside it on hover
const railLink = `rail-link relative rounded-md px-3 py-2 text-[0.9375rem] font-medium text-muted transition-colors hover:bg-rule/40 hover:text-ink ${focusRing}`;

// Job Tracker is an app, so it has an app's frame: a rail down the left on
// wide screens (a bar across the top on narrow ones), and the page beside it
export async function Header() {
  const session = await getSession();
  const isDemo = session ? isDemoEmail(session.user.email) : false;

  return (
    <header className="z-10 flex shrink-0 flex-col border-b border-rule bg-surface/70 xl:sticky xl:top-0 xl:h-dvh xl:w-60 xl:border-r xl:border-b-0">
      <div className="flex items-center justify-between gap-4 px-5 py-4 xl:block xl:px-5 xl:pt-6 xl:pb-8">
        <Link
          href={session ? "/jobs" : "/"}
          className={`logo flex items-center gap-2.5 rounded-sm text-[1.0625rem] font-bold tracking-tight ${focusRing}`}>
          <Mark />
          Job Tracker
        </Link>
        <p className={`mt-2 hidden text-sm leading-snug xl:block ${muted}`}>
          Every application, and where it stands.
        </p>
        <div className="flex items-center gap-1 xl:hidden">
          {!session && (
            <Link href="/sign-in" className={`${railLink} py-1`}>
              Sign in
            </Link>
          )}
          <ThemeToggle />
        </div>
      </div>

      <nav aria-label="Account" className="flex flex-wrap items-center gap-1 px-3 pb-3 xl:flex-1 xl:flex-col xl:flex-nowrap xl:items-stretch xl:pb-6">
        {session ?
          <>
            <Link href="/jobs" className={railLink}>
              Your applications
            </Link>
            <div className="mt-auto hidden border-t border-rule px-3 pt-4 xl:block">
              <p className="truncate text-sm font-medium">{session.user.name}</p>
              <p className={`truncate text-xs ${muted}`}>{session.user.email}</p>
            </div>
            <form action={signOut}>
              <button type="submit" className={`${railLink} w-full text-left`}>
                Sign out
              </button>
            </form>
          </>
        : <>
            <div className="grid w-full grid-cols-2 gap-2 px-1 xl:grid-cols-1">
              <DemoButton className={`${button("primary")} w-full`}>Try the demo</DemoButton>
              <Link href="/sign-up" className={`${button("secondary")} w-full`}>
                Create an account
              </Link>
            </div>
            <Link href="/sign-in" className={`${railLink} mt-2 hidden xl:block`}>
              Sign in
            </Link>
            <p className={`mt-2 hidden px-3 text-xs leading-relaxed xl:block ${muted}`}>
              The demo saves your changes for a day. An account keeps them, with notes, links and a
              list you can search.
            </p>
            {/* What the board on the start page answers to, mouse or keyboard */}
            <div className="mt-6 hidden border-t border-rule px-3 pt-5 xl:block">
              <p id="board-help" className={`text-xs font-medium tracking-wide uppercase ${muted}`}>
                On the board
              </p>
              <ul aria-labelledby="board-help" className="mt-3 space-y-2.5 text-sm">
                <li>Drag a card to another column</li>
                <li>
                  <kbd className="kbd">Tab</kbd> to a card&apos;s status, <kbd className="kbd">&uarr;</kbd>{" "}
                  <kbd className="kbd">&darr;</kbd> to browse, <kbd className="kbd">Enter</kbd> to move it
                </li>
                <li>
                  A <span className="text-waiting">yellow dot</span> means two weeks without an answer
                </li>
              </ul>
            </div>
            <a
              href="https://github.com/alexanderjonasson/job-tracker"
              className={`${railLink} hidden xl:mt-auto xl:block`}>
              Source on GitHub
            </a>
          </>
        }
      </nav>

      {isDemo && (
        <aside aria-label="Demo account" className="mx-3 mb-3 rounded-md bg-accent-soft p-3 text-sm">
          You&apos;re in a demo account. It&apos;s deleted within two days.{" "}
          <Link href="/sign-up" className={link}>
            Create your own
          </Link>
        </aside>
      )}

      <div className="hidden border-t border-rule px-5 py-3 xl:flex xl:items-center xl:justify-between">
        <span className={`text-xs ${muted}`}>Theme</span>
        <ThemeToggle />
      </div>
    </header>
  );
}
