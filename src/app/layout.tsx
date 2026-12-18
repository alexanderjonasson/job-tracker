import type { Metadata } from "next";
import { Suspense } from "react";
import { IBM_Plex_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

// A plain, technical face with even figures: this is a tool, not a brochure
const plex = IBM_Plex_Sans({
  variable: "--font-plex",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

// The site's own address: BETTER_AUTH_URL, or the production domain on Vercel
const siteUrl =
  process.env.BETTER_AUTH_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ?
    `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000");

export const metadata: Metadata = {
  // Absolute links for the share image. Without this, Next guesses the
  // address and the build and the server can disagree.
  metadataBase: new URL(siteUrl),
  title: { default: "Job Tracker – know where every application stands", template: "%s – Job Tracker" },
  description: "Know where every job application stands, and which ones need a follow-up.",
  // Large preview when shared; the image itself is app/opengraph-image.tsx
  twitter: { card: "summary_large_image" },
};

// Runs before the first paint, so dark mode never flashes light
const themeScript = `
try {
  const theme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  if (theme === "dark" || (!theme && prefersDark)) {
    document.documentElement.classList.add("dark");
  }
} catch {}
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${plex.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col xl:flex-row">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-on-accent">
          Skip to content
        </a>
        <Suspense fallback={<div className="h-16 border-b border-rule xl:h-dvh xl:w-60 xl:border-r xl:border-b-0" />}>
          <Header />
        </Suspense>
        <div id="main" className="flex min-w-0 flex-1 flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
