"use client";

// Deleting removes the application and its whole timeline, so it asks first.
// Without JavaScript the form still works, just without the question.
export function DeleteJobButton({
  company,
  className,
  children,
  "aria-label": ariaLabel,
}: {
  company: string;
  className: string;
  children: React.ReactNode;
  "aria-label"?: string;
}) {
  return (
    <button
      type="submit"
      aria-label={ariaLabel}
      className={className}
      onClick={(event) => {
        if (!window.confirm(`Delete the application at ${company}? This can't be undone.`)) {
          event.preventDefault();
        }
      }}>
      {children}
    </button>
  );
}
