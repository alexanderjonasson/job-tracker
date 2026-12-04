// Shared Tailwind classes so the same element looks the same on every page

export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-950";

const button = `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`;

export const buttonPrimary = `${button} bg-blue-600 text-white shadow-sm hover:bg-blue-700`;

export const buttonSecondary = `${button} border border-gray-300 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:hover:bg-gray-800`;

export const buttonGhost = `${button} hover:bg-gray-100 dark:hover:bg-gray-800`;

export const buttonDanger = `${button} text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950`;

export const input =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-950";

export const label = "mb-1 block text-sm font-medium";

export const card =
  "rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900";

export const muted = "text-gray-600 dark:text-gray-400";

export const link = `rounded font-medium text-blue-600 underline-offset-4 hover:underline dark:text-blue-400 ${focusRing}`;

export const errorText = "text-sm font-medium text-red-600 dark:text-red-400";
