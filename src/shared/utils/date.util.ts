/**
 * Date utility functions.
 */

/** Returns the current UTC ISO string. */
export function nowISO(): string {
  return new Date().toISOString();
}

/** Add days to a date and return the new Date. */
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Check if a date string is valid. */
export function isValidDate(dateString: string): boolean {
  const d = new Date(dateString);
  return !isNaN(d.getTime());
}

/** Format a Date to YYYY-MM-DD string. */
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0] ?? '';
}

/** Returns the difference between two dates in milliseconds. */
export function dateDiffMs(a: Date, b: Date): number {
  return Math.abs(a.getTime() - b.getTime());
}
