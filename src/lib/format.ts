// Dates are shown in Swedish time, so a server running in UTC doesn't move
// an application done late in the evening to the day before
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Stockholm",
});

export function formatDate(date: Date): string {
  return dateFormat.format(date);
}
