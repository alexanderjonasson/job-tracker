import type { CSSProperties } from "react";

// Shared Tailwind classes. Colours are the tokens in globals.css, so every
// class works in both themes.

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

const buttonBase = `inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-[color,background-color,border-color,scale] duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

// Colour and size are separate so two classes never fight over the same
// property (px-4 and px-2.5 on one element, for example).
const buttonColors = {
  primary: "bg-accent text-on-accent hover:bg-accent-hover",
  secondary: "border border-rule-strong bg-surface text-ink hover:border-ink",
  quiet: "text-muted hover:text-ink",
  danger: "text-muted hover:bg-rejected-soft hover:text-rejected",
};

const buttonSizes = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-[0.9375rem]",
  lg: "px-5 py-2.5 text-[0.9375rem]",
  // Text-like buttons that line up with the text around them
  inline: "px-2.5 py-2 text-[0.9375rem]",
};

export function button(color: keyof typeof buttonColors, size: keyof typeof buttonSizes = "md") {
  return `${buttonBase} ${buttonColors[color]} ${buttonSizes[size]}`;
}

export const buttonPrimary = button("primary");

export const buttonSecondary = button("secondary");

export const buttonQuiet = button("quiet", "inline");

export const buttonDanger = button("danger", "inline");

export const input = `w-full rounded-md border border-rule-strong bg-surface px-3 py-2 text-[0.9375rem] text-ink placeholder:text-muted/70 ${focusRing}`;

export const label = "mb-1.5 block text-sm font-medium";

export const muted = "text-muted";

export const link = `rounded-sm text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent ${focusRing}`;

export const errorText = "text-sm font-medium text-rejected";

// The position in a list, read by the .settle and .bar-grow animations in
// globals.css to stagger them
export const stagger = (i: number): CSSProperties & Record<"--i", number> => ({ "--i": i });

export const pageWidth = "mx-auto w-full max-w-6xl px-5 sm:px-8";
