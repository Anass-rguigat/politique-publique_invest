const SLUG_ALIASES = {
  'eddakhla-oued-eddahab': 'dakhla-oued-ed-dahab',
  'dakhla-oued-eddahab': 'dakhla-oued-ed-dahab',
  'dakhla-oued-ed-dahab': 'dakhla-oued-ed-dahab',
};

export function normalizeRegionSlug(slug) {
  if (!slug || typeof slug !== 'string') return '';
  const s = slug.toLowerCase().trim();
  return SLUG_ALIASES[s] || s;
}
