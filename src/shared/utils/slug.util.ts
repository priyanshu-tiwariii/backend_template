/**
 * Slug utility for generating URL-friendly slugs from strings.
 */

/** Convert a string to a URL-friendly slug. */
export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')    // Remove non-word chars (except spaces and hyphens)
    .replace(/[\s_]+/g, '-')      // Replace spaces and underscores with hyphens
    .replace(/-+/g, '-')          // Collapse multiple hyphens
    .replace(/^-+|-+$/g, '');     // Trim leading/trailing hyphens
}

/** Generate a unique slug by appending a random suffix. */
export function toUniqueSlug(input: string, length: number = 6): string {
  const base = toSlug(input);
  const suffix = Math.random().toString(36).substring(2, 2 + length);
  return `${base}-${suffix}`;
}
