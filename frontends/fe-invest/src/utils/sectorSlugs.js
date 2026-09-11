/** Normalize sector page slug for URL matching (navbar, detail page, links). */
export function normalizeSectorSlug(slug) {
  if (!slug || typeof slug !== 'string') return '';
  try {
    return decodeURIComponent(slug).toLowerCase().trim();
  } catch {
    return slug.toLowerCase().trim();
  }
}
