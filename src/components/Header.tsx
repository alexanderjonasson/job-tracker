import Link from "next/link";
import { getSession } from "@/lib/dal";
import { isDemoEmail } from "@/lib/demo";
import { signOut } from "@/app/auth-actions";
import { buttonQuiet, focusRing, link, muted, pageWidth } from "@/lib/ui";
import { ThemeToggle } from "./ThemeToggle";

// The mark: three stops on a road, the last one reached
function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 12" className="h-3 w-7">
      <path d="M3 6h22" stroke="currentColor" strokeWidth="1.5" className="text-rule-strong" />
      <circle cx="3" cy="6" r="3" className="fill-accent" />
      <circle cx="14" cy="6" r="3" className="fill-accent" />
      <circle cx="25" cy="6" r="2.25" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-accent" />
    </svg>
  );
}

export async function Header() {
  const session = await getSession();
  const isDemo = session ? isDemoEmail(session.user.email) : false;

  return (
    <>
      {isDemo && (
        <aside aria-label="Demo account" className="bg-accent-soft px-5 py-2 text-center text-sm">
          You&apos;re in a demo account with example data. It&apos;s deleted after 24 hours.{" "}
          <Link href="/sign-up" className={link}>
            Create your own account
          </Link>
        </aside>
      )}
      <header className="border-b border-rule">
        <div className={`${pageWidth} flex h-16 items-center justify-between gap-4`}>
          <Link
            href={session ? "/jobs" : "/"}
            className={`flex items-center gap-2.5 rounded-sm text-[1.0625rem] font-bold tracking-tight ${focusRing}`}>
            <Mark />
            Job Tracker
          </Link>
          <nav aria-label="Account" className="flex items-center gap-1">
            {session ?
              <>
                <span className={`mr-2 hidden text-sm sm:inline ${muted}`}>{session.user.name}</span>
                <form action={signOut}>
                  <button type="submit" className={buttonQuiet}>
                    Sign out
                  </button>
                </form>
              </>
            : <Link href="/sign-in" className={buttonQuiet}>
                Sign in
              </Link>
            }
            <ThemeToggle />
          </nav>
        </div>
      </header>
    </>
  );
}
