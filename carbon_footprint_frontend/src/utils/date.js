/**
 * Format API dates without timezone shifting YYYY-MM-DD values.
 * Example: 2026-08-09 -> 09 Aug 2026
 */
export function formatDisplayDate(value) {
  if (!value) return "—";
  const raw = String(value).slice(0, 10);
  const parts = raw.split("-");
  if (parts.length !== 3) return String(value);

  const [year, month, day] = parts.map(Number);
  if (!year || !month || !day || month < 1 || month > 12 || day < 1 || day > 31) {
    return String(value);
  }

  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}
