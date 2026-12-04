import Link from "next/link";
import { getSession } from "@/lib/dal";
import { signOut } from "@/app/auth-actions";
import { buttonGhost, focusRing, muted } from "@/lib/ui";
import { ThemeToggle } from "./ThemeToggle";

export async function Header() {
  const session = await getSession();

  return (
    <header className="border-b border-gray-200 bg-white/80 backdrop-blur dark:border-gray-800 dark:bg-gray-950/80">
      <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between gap-4 px-4">
        <Link
          href={session ? "/jobs" : "/"}
          className={`rounded text-lg font-bold tracking-tight ${focusRing}`}>
          Job Tracker
        </Link>
        <nav aria-label="Account" className="flex items-center gap-1">
          {session ?
            <>
              <span className={`mr-2 hidden text-sm sm:inline ${muted}`}>
                {session.user.name}
              </span>
              <form action={signOut}>
                <button type="submit" className={buttonGhost}>
                  Sign out
                </button>
              </form>
            </>
          : <>
              <Link href="/sign-in" className={buttonGhost}>
                Sign in
              </Link>
              <Link href="/sign-up" className={buttonGhost}>
                Create account
              </Link>
            </>
          }
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
