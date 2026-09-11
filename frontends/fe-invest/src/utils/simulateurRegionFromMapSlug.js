/**
 * Associe le slug carte (MoroccoMapReal) au référentiel régions simulateur.
 * Préfère le champ slug API ; sinon normalise le nom.
 */

import { normalizeRegionSlug } from './regionSlugs';
import { MAP_REGION_ORDER } from '../components/common/MoroccoMapReal';

export function regionNameToSlug(name) {
  if (!name || typeof name !== 'string') return '';
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Trouve l’entrée `regions[]` du JSON simulateur pour un slug carte.
 * @param {string} mapSlug
 * @param {{ name?: string, id?: string, slug?: string }[]} regions
 */
export function resolveRegionFromMapSlug(mapSlug, regions) {
  if (!mapSlug || !Array.isArray(regions)) return null;
  const target = normalizeRegionSlug(mapSlug);

  const bySlug = regions.find((r) => normalizeRegionSlug(r?.slug || '') === target);
  if (bySlug) return bySlug;

  const byNormalizedName = regions.find((r) => {
    const n = r?.name;
    if (!n || typeof n !== 'string') return false;
    return normalizeRegionSlug(regionNameToSlug(n)) === target;
  });
  if (byNormalizedName) return byNormalizedName;

  return null;
}

/** Slug carte à passer à MoroccoMapReal quand on choisit une région dans la liste. */
export function mapSlugFromRegionName(regionName, regions = null) {
  if (!regionName || typeof regionName !== 'string') return null;
  if (Array.isArray(regions)) {
    const hit = regions.find((r) => r?.name === regionName);
    if (hit?.slug) return normalizeRegionSlug(hit.slug);
  }
  const ns = normalizeRegionSlug(regionNameToSlug(regionName));
  return (
    MAP_REGION_ORDER.find((slug) => normalizeRegionSlug(slug) === ns)
    || ns
    || null
  );
}
