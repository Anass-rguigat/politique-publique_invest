import { normalizeRegionSlug } from './regionSlugs';

/** Domaines de spécialisation (liste fixe) pour certaines régions sans projets : secteurs unifiés absents → affichage de secours. Titres alignés sur le CMS. */
export const REGION_ATOUTS_FALLBACK_SECTORS = {
  'souss-massa': [
    'AGRICULTURE & AGROALIMENTAIRE',
    'INDUSTRIE & MANUFACTURING',
    'ÉNERGIE & MINES',
    'TOURISME',
    'ÉCONOMIE BLEUE & PÊCHE',
    'OFFSHORING & OUTSOURCING',
    'LOGISTIQUE',
    'TECHNOLOGIE & INNOVATION',
  ],
  'casablanca-settat': [
    'INDUSTRIE & MANUFACTURING',
    'SANTÉ & INDUSTRIE PHARMACEUTIQUE',
    'COMMERCE & SERVICES',
    'ÉNERGIE & MINES',
    'LOGISTIQUE',
    'OFFSHORING & OUTSOURCING',
    'TOURISME',
    'AGRICULTURE & AGROALIMENTAIRE',
  ],
  oriental: [
    'LOGISTIQUE',
    'INDUSTRIE & MANUFACTURING',
    'ÉNERGIE & MINES',
    'TOURISME',
    'OFFSHORING & OUTSOURCING',
    'TECHNOLOGIE & INNOVATION',
  ],
  'dakhla-oued-ed-dahab': [
    'SANTÉ & INDUSTRIE PHARMACEUTIQUE',
    'BTP & CONSTRUCTION',
    'TOURISME',
    'ÉDUCATION',
    'INDUSTRIE & MANUFACTURING',
    'COMMERCE & SERVICES',
    'LOGISTIQUE',
    'ÉNERGIE & MINES',
    'ÉCONOMIE BLEUE & PÊCHE',
    'EAU & ENVIRONNEMENT',
  ],
};

/** Même règle que contentApi.slugify pour les URLs secteur. */
export function slugifySecteurLabel(text) {
  if (!text || typeof text !== 'string') return '';
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, '-')
    .replace(/&/g, 'et')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getAtoutsFallbackSectors(regionSlug) {
  const s = normalizeRegionSlug(regionSlug || '');
  return REGION_ATOUTS_FALLBACK_SECTORS[s] || null;
}
