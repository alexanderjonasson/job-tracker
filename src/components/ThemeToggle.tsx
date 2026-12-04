"use client";

import { buttonQuiet } from "@/lib/ui";

export function ThemeToggle() {
  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {}
  }

  return (
    <button type="button" onClick={toggleTheme} aria-label="Switch between light and dark" className={buttonQuiet}>
      {/* A half-filled circle reads as "theme" in both modes */}
      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-[1.125rem]">
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 2.75a7.25 7.25 0 0 1 0 14.5z" fill="currentColor" />
      </svg>
    </button>
  );
}
