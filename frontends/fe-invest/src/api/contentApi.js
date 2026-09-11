import { getApiBase, get, clearResponseCache } from './client';
import { resolveFileUrl } from '../utils/fileUrl';
import {
  API_PROJETS,
  API_REGIONS,
  API_SECTEURS,
  API_SECTEURS_PROJETS,
  API_PALIER_INVESTISSEMENT,
  API_PALIER_EMPLOI,
  API_TYPES_ESERVICE,
  API_TYPES_INFRASTRUCTURE,
  API_ORGANISATIONS,
  API_FICHES_SECTEURS,
  API_FICHES_REGIONS,
  API_PAGE_ACCUEIL_HERO,
  API_PAGE_ACCUEIL_DESTINATIONS,
  API_PAGE_ACCUEIL_HISTOIRES,
  API_PAGE_ACCUEIL_EVENEMENTS,
  API_OPPORTUNITES_PRET_INVESTIR,
  API_ESERVICES,
  API_INFRASTRUCTURES,
  API_OPPORTUNITES_STATS,
  API_OPPORTUNITES_HERO,
  API_HERO_FINANCEMENT,
  API_HERO_INFRASTRUCTURE,
  API_HERO_REGLEMENTATION,
  API_HERO_ESERVICES,
  API_HERO_ACCORDS,
  API_HERO_CHARTE,
  API_HERO_TPME,
  apiRegionChiffres,
  apiProjetsParSecteur,
  apiProjetsParRegion,
  apiProjetsCountSecteur,
  apiProjetsCountRegion,
} from './endpoints';
import { normalizeRegionSlug } from '../utils/regionSlugs';

export { getApiBase, resolveFileUrl };

const API_LOCAL_CACHE_TTL_MS = 5000;
const PROJETS_PAGE_LIMIT = 50;
const PROJETS_FILTER_LIMIT = 50;
const REGION_SECTEURS_PAGE_SIZE = 100;
const PROJETS_PAGINATED_LIMIT = 9;
const ESERVICE_PAGE_SIZE = 24;

let _heroLandingCache = null;
let _pretAInvestirCache = null;
let _destinationLandingCache = null;
let _histoiresLandingCache = null;
let _evenementsLandingCache = null;
let _opportunitesHeroCache = null;
let _infraHeroCache = null;
let _financementHeroCache = null;
let _reglementationHeroCache = null;
let _eservicesHeroCache = null;
let _accordsHeroCache = null;
let _lastCmsVersion = null;

function cacheGet(entry) {
  if (!entry) return null;
  if (entry.exp > Date.now()) return entry.data;
  return null;
}

function cacheSet(key, data) {
  return { data, exp: Date.now() + API_LOCAL_CACHE_TTL_MS };
}

function str(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v.trim();
  return String(v).trim();
}

export function toUuid(id) {
  if (!id || typeof id !== 'string') return id;
  return id;
}

export async function fetchPortailVersion() {
  try {
    const json = await get('api/portail/version', {}, { cache: { enabled: false } });
    const v = json?.version != null ? Number(json.version) : 0;
    return Number.isFinite(v) ? v : 0;
  } catch {
    return 0;
  }
}

export function clearPortailClientCaches() {
  _heroLandingCache = null;
  _pretAInvestirCache = null;
  _destinationLandingCache = null;
  _histoiresLandingCache = null;
  _evenementsLandingCache = null;
  _opportunitesHeroCache = null;
  _infraHeroCache = null;
  _financementHeroCache = null;
  _reglementationHeroCache = null;
  _eservicesHeroCache = null;
  _accordsHeroCache = null;
  clearResponseCache((k) => typeof k === 'string' && k.includes('/api/portail/'));
}

function mapKickerHero(data) {
  if (!data || typeof data !== 'object' || !Object.keys(data).length) return null;
  const cards = Array.isArray(data.cards)
    ? data.cards
        .map((c, i) => ({
          id: c.id || `s${i + 1}`,
          label: str(c.label),
          value: str(c.value),
        }))
        .filter((c) => c.label || c.value)
    : [];
  const mapped = {
    kicker: str(data.kicker),
    title: str(data.title),
    accent: str(data.accent),
    description: str(data.description),
    cards,
  };
  const hasText = mapped.kicker || mapped.title || mapped.accent || mapped.description || cards.length;
  return hasText ? mapped : null;
}

function mapSimpleHero(data) {
  if (!data || typeof data !== 'object' || !Object.keys(data).length) return null;
  const title = str(data.title);
  const description = str(data.description);
  const imageUrl = data.imageUrl ? resolveFileUrl(data.imageUrl) : '';
  if (!title && !description && !imageUrl) return null;
  return { title, description, imageUrl };
}

export async function refreshPortailIfChanged() {
  const v = await fetchPortailVersion();
  if (_lastCmsVersion == null) {
    _lastCmsVersion = v;
    return false;
  }
  if (v !== _lastCmsVersion) {
    _lastCmsVersion = v;
    clearPortailClientCaches();
    return true;
  }
  return false;
}

async function fetchProjetsPage(offset, limit = PROJETS_PAGE_LIMIT, filters = {}) {
  const query = { offset, limit, ...filters };
  const json = await get(API_PROJETS, query, { cache: { enabled: true } });
  return {
    items: Array.isArray(json?.items) ? json.items : [],
    total: json?.total != null ? Number(json.total) : null,
  };
}

export async function fetchProjets() {
  const first = await fetchProjetsPage(0, PROJETS_PAGE_LIMIT);
  let all = [...first.items];
  const total = first.total;
  if (total != null && total > PROJETS_PAGE_LIMIT) {
    const offsets = [];
    for (let o = PROJETS_PAGE_LIMIT; o < total; o += PROJETS_PAGE_LIMIT) offsets.push(o);
    const rest = await Promise.all(offsets.map((o) => fetchProjetsPage(o, PROJETS_PAGE_LIMIT)));
    for (const r of rest) all = all.concat(r.items);
  } else {
    let offset = all.length;
    while (all.length >= PROJETS_PAGE_LIMIT) {
      const next = await fetchProjetsPage(offset, PROJETS_PAGE_LIMIT);
      if (!next.items.length) break;
      all = all.concat(next.items);
      offset += next.items.length;
    }
  }
  return all;
}

export async function fetchProjetsWithProgress(onProgress) {
  const first = await fetchProjetsPage(0, PROJETS_PAGE_LIMIT);
  let all = [...first.items];
  if (onProgress) onProgress(all);
  const total = first.total;
  if (total != null && total > PROJETS_PAGE_LIMIT) {
    const offsets = [];
    for (let o = PROJETS_PAGE_LIMIT; o < total; o += PROJETS_PAGE_LIMIT) offsets.push(o);
    const rest = await Promise.all(offsets.map((o) => fetchProjetsPage(o, PROJETS_PAGE_LIMIT)));
    for (const r of rest) all = all.concat(r.items);
    if (onProgress) onProgress(all);
  } else {
    let offset = all.length;
    while (all.length >= PROJETS_PAGE_LIMIT) {
      const next = await fetchProjetsPage(offset, PROJETS_PAGE_LIMIT);
      if (!next.items.length) break;
      all = all.concat(next.items);
      offset += next.items.length;
      if (onProgress) onProgress(all);
    }
  }
  return all;
}

export async function fetchProjetsByRegion(regionId, offset = 0, limit = REGION_SECTEURS_PAGE_SIZE) {
  if (!regionId) return [];
  try {
    const json = await get(API_PROJETS, {
      offset,
      limit,
      regionId: toUuid(regionId),
    }, { cache: { enabled: true } });
    return Array.isArray(json?.items) ? json.items : [];
  } catch {
    return [];
  }
}

export async function fetchProjetsCountBySector(sectorId) {
  if (!sectorId) return null;
  try {
    const json = await get(apiProjetsCountSecteur(toUuid(sectorId)), {}, { cache: { enabled: false } });
    const n = json?.count != null ? Number(json.count) : null;
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export async function fetchProjetsCountByRegion(regionId) {
  if (!regionId) return null;
  try {
    const json = await get(apiProjetsCountRegion(toUuid(regionId)), {}, { cache: { enabled: false } });
    const n = json?.count != null ? Number(json.count) : null;
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export function uniqueSecteursUnifiesFromProjets(projects) {
  if (!Array.isArray(projects)) return [];
  const seen = new Map();
  for (const p of projects) {
    const raw = (p?.secteur_unifie && String(p.secteur_unifie).trim()) || '';
    if (!raw) continue;
    const key = raw.toLowerCase();
    if (!seen.has(key)) seen.set(key, raw);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
}

export async function fetchAllSecteursUnifiesByRegion(regionId) {
  if (!regionId) return [];
  try {
    const all = await fetchAllProjetsByRegion(regionId);
    return uniqueSecteursUnifiesFromProjets(all);
  } catch {
    return [];
  }
}

export async function fetchBanqueDeProjets() {
  try {
    const data = await get(API_ORGANISATIONS, {}, { cache: { enabled: true } });
    return (Array.isArray(data) ? data : []).filter((b) => b?.title);
  } catch {
    return [];
  }
}

export async function fetchProjetsBySector(sectorId, offset = 0, limit = PROJETS_FILTER_LIMIT) {
  if (!sectorId) return [];
  try {
    const json = await get(API_PROJETS, {
      offset,
      limit,
      sectorId: toUuid(sectorId),
    }, { cache: { enabled: true } });
    return Array.isArray(json?.items) ? json.items : [];
  } catch {
    return [];
  }
}

export async function fetchAllProjetsBySector(sectorId) {
  if (!sectorId) return [];
  try {
    const json = await get(apiProjetsParSecteur(toUuid(sectorId)), { nocache: 1 }, { cache: { enabled: false } });
    return Array.isArray(json?.items) ? json.items : [];
  } catch {
    return [];
  }
}

export async function fetchAllProjetsByRegion(regionId) {
  if (!regionId) return [];
  try {
    const json = await get(apiProjetsParRegion(toUuid(regionId)), { nocache: 1 }, { cache: { enabled: false } });
    return Array.isArray(json?.items) ? json.items : [];
  } catch {
    return [];
  }
}

export async function fetchRegions({ forMap = false } = {}) {
  const data = await get(API_REGIONS, {}, { cache: { enabled: !forMap } });
  return (Array.isArray(data) ? data : [])
    .map((t) => ({
      name: str(t.name),
      id: t.id,
      slug: str(t.slug),
      shapeIso: str(t.shapeIso || t.shape_iso || ''),
      mapOrder: t.mapOrder != null ? Number(t.mapOrder) : t.map_order != null ? Number(t.map_order) : null,
      geometry: t.geometry || null,
    }))
    .filter((x) => x.name);
}

export async function fetchPalierInvestissementTerms() {
  try {
    const data = await get(API_PALIER_INVESTISSEMENT, {}, { cache: { enabled: false } });
    return (Array.isArray(data) ? data : [])
      .map((t) => ({ id: t.id, name: str(t.name), value: t.id }))
      .filter((x) => x.name);
  } catch {
    return [];
  }
}

export async function fetchPalierEmploisTerms() {
  try {
    const data = await get(API_PALIER_EMPLOI, {}, { cache: { enabled: false } });
    return (Array.isArray(data) ? data : [])
      .map((t) => ({ id: t.id, name: str(t.name), value: t.id }))
      .filter((x) => x.name);
  } catch {
    return [];
  }
}

export async function fetchSecteurs() {
  const data = await get(API_SECTEURS, {}, { cache: { enabled: true } });
  return (Array.isArray(data) ? data : []).map((t) => str(t.name)).filter(Boolean);
}

export async function fetchSecteursWithIds() {
  const data = await get(API_SECTEURS, {}, { cache: { enabled: true } });
  return (Array.isArray(data) ? data : [])
    .map((t) => ({ name: str(t.name), id: t.id }))
    .filter((x) => x.name && !/^0 prime /i.test(x.name));
}

export async function fetchDisplaySecteursWithIds() {
  // Opportunités filter: only secteurs that have at least one published projet
  try {
    const data = await get(API_SECTEURS_PROJETS, {}, { cache: { enabled: false } });
    return (Array.isArray(data) ? data : [])
      .map((t) => ({ name: str(t.name), id: t.id }))
      .filter((x) => x.name && x.id);
  } catch {
    return [];
  }
}

export async function fetchProjetsTotalCount() {
  try {
    const json = await get(API_PROJETS, { offset: 0, limit: 1 }, { cache: { enabled: true } });
    return json?.total != null ? Number(json.total) : null;
  } catch {
    return null;
  }
}

export async function fetchProjetsPaginated({
  offset = 0,
  limit = PROJETS_PAGINATED_LIMIT,
  regionId,
  sectorId,
  palierInv,
  palierEmp,
  search,
} = {}) {
  const query = { offset, limit };
  if (regionId) query.regionId = toUuid(regionId);
  if (sectorId) query.sectorId = toUuid(sectorId);
  if (palierInv != null && palierInv !== '') query.palierInv = toUuid(palierInv);
  if (palierEmp != null && palierEmp !== '') query.palierEmp = toUuid(palierEmp);
  if (search != null && String(search).trim() !== '') query.search = String(search).trim();
  const json = await get(API_PROJETS, query, { cache: { enabled: false } });
  const projects = Array.isArray(json?.items) ? json.items : [];
  const totalCount = json?.total != null ? Number(json.total) : null;
  return { projects, totalCount };
}

export async function fetchSecteursContent() {
  const data = await get(API_FICHES_SECTEURS, {}, { cache: { enabled: true } });
  return (Array.isArray(data) ? data : []).map((row) => ({
    id: row.id,
    title: str(row.title),
    slug: str(row.slug),
    tagline: str(row.tagline),
    description: str(row.description),
    stats: Array.isArray(row.stats) ? row.stats : [],
    heroImage: resolveFileUrl(row.heroImage),
    secteurName: str(row.secteurName),
    secteurId: row.secteurId ?? null,
  }));
}

export async function fetchRegionContent() {
  const data = await get(API_FICHES_REGIONS, {}, { cache: { enabled: true } });
  return (Array.isArray(data) ? data : []).map((row) => ({
    id: row.id,
    title: str(row.title),
    slug: normalizeRegionSlug(str(row.slug || row.title)),
    tagline: str(row.tagline),
    description: str(row.description),
    stats: Array.isArray(row.stats) ? row.stats : [],
    heroImage: resolveFileUrl(row.heroImage),
    regionName: str(row.regionName),
    regionId: row.regionId ?? null,
  }));
}

export async function fetchHeroSectionLandingPage() {
  const hit = cacheGet(_heroLandingCache);
  if (hit) return hit;
  const data = await get(API_PAGE_ACCUEIL_HERO, {}, { cache: { enabled: true } });
  if (!data || !Object.keys(data).length) return null;
  const result = {
    title: str(data.title),
    mainTitle: str(data.mainTitle),
    description: str(data.description),
    stats: Array.isArray(data.stats) ? data.stats : [],
  };
  _heroLandingCache = cacheSet('hero', result);
  return result;
}

export async function fetchHeroSectionOpportunites() {
  return fetchOpportunitesHero();
}

export async function fetchOpportunitesStats() {
  return get(API_OPPORTUNITES_STATS, {}, { cache: { enabled: true, ttlMs: 120000 } });
}

export async function fetchOpportunitesHero({ nocache = false } = {}) {
  if (!nocache) {
    const hit = cacheGet(_opportunitesHeroCache);
    if (hit) return hit;
  }
  const q = nocache ? { nocache: 1 } : {};
  const cache = nocache ? { enabled: false } : { enabled: true, ttlMs: 120000 };
  const data = await get(API_OPPORTUNITES_HERO, q, { cache });
  const result = mapKickerHero(data);
  if (!nocache) _opportunitesHeroCache = cacheSet('oppHero', result);
  return result;
}

export async function fetchInfrastructureHero() {
  const hit = cacheGet(_infraHeroCache);
  if (hit) return hit;
  const data = await get(API_HERO_INFRASTRUCTURE, {}, { cache: { enabled: true, ttlMs: 120000 } });
  const result = mapSimpleHero(data);
  if (result) _infraHeroCache = cacheSet('infraHero', result);
  return result;
}

export async function fetchFinancementHero() {
  const hit = cacheGet(_financementHeroCache);
  if (hit) return hit;
  const data = await get(API_HERO_FINANCEMENT, {}, { cache: { enabled: true } });
  const result = mapKickerHero(data);
  _financementHeroCache = cacheSet('finHero', result);
  return result;
}

export async function fetchFiscaliteHero() {
  return fetchFinancementHero();
}

export async function fetchReglementationHero() {
  const hit = cacheGet(_reglementationHeroCache);
  if (hit) return hit;
  const data = await get(API_HERO_REGLEMENTATION, {}, { cache: { enabled: true } });
  const result = mapKickerHero(data);
  _reglementationHeroCache = cacheSet('rglHero', result);
  return result;
}

export async function fetchEservicesHero() {
  const hit = cacheGet(_eservicesHeroCache);
  if (hit) return hit;
  const data = await get(API_HERO_ESERVICES, {}, { cache: { enabled: true } });
  const result = mapKickerHero(data);
  _eservicesHeroCache = cacheSet('esvcHero', result);
  return result;
}

export async function fetchAccordsHero() {
  const hit = cacheGet(_accordsHeroCache);
  if (hit) return hit;
  const data = await get(API_HERO_ACCORDS, {}, { cache: { enabled: true } });
  const result = mapKickerHero(data);
  _accordsHeroCache = cacheSet('accHero', result);
  return result;
}

export async function fetchPretAInvestirOpportunites() {
  const hit = cacheGet(_pretAInvestirCache);
  if (hit) return hit;
  const data = await get(API_OPPORTUNITES_PRET_INVESTIR, {}, { cache: { enabled: true } });
  const result = (Array.isArray(data) ? data : []).map((row) => ({
    id: row.id || '',
    title: str(row.title),
    description: str(row.description),
  }));
  _pretAInvestirCache = cacheSet('pret', result);
  return result;
}

export async function fetchRegionEnChiffresRegionPage(regionId) {
  if (!regionId) return [];
  const data = await get(apiRegionChiffres(toUuid(regionId)), {}, { cache: { enabled: true } });
  return (Array.isArray(data) ? data : []).map((row) => ({
    id: row.id || '',
    label: str(row.label),
    value: str(row.value),
  }));
}

export async function fetchDestinationLandingPage() {
  const hit = cacheGet(_destinationLandingCache);
  if (hit) return hit;
  const data = await get(API_PAGE_ACCUEIL_DESTINATIONS, {}, { cache: { enabled: true } });
  const result = (Array.isArray(data) ? data : []).map((row) => ({
    id: row.id,
    title: str(row.title),
    description: str(row.description),
  }));
  _destinationLandingCache = cacheSet('dest', result);
  return result;
}

export async function fetchHistoiresLandingPage() {
  const hit = cacheGet(_histoiresLandingCache);
  if (hit) return hit;
  const data = await get(API_PAGE_ACCUEIL_HISTOIRES, {}, { cache: { enabled: true } });
  const result = (Array.isArray(data) ? data : []).map((row) => ({
    id: row.id,
    title: str(row.title),
    description: str(row.description),
    speakerName: str(row.speakerName),
    imageUrl: resolveFileUrl(row.imageUrl),
  }));
  _histoiresLandingCache = cacheSet('histoires', result);
  return result;
}

export async function fetchEvenementsLandingPage() {
  const hit = cacheGet(_evenementsLandingCache);
  if (hit) return hit;
  const data = await get(API_PAGE_ACCUEIL_EVENEMENTS, {}, { cache: { enabled: true } });
  const result = (Array.isArray(data) ? data : []).map((row) => ({
    id: row.id,
    title: str(row.title),
    date: row.date ?? '',
    description: str(row.description),
    linkUrl: str(row.linkUrl),
    imageUrl: resolveFileUrl(row.imageUrl),
  }));
  _evenementsLandingCache = cacheSet('evenements', result);
  return result;
}

export async function fetchReferentielTypeEservice() {
  const data = await get(API_TYPES_ESERVICE, {}, { cache: { enabled: false } });
  return (Array.isArray(data) ? data : [])
    .map((t) => ({ id: t.id, name: str(t.name) }))
    .filter((t) => t.name);
}

export async function fetchEServicesPaginated({ offset = 0, limit = ESERVICE_PAGE_SIZE, typeId = null } = {}) {
  const query = { offset, limit };
  if (typeId && typeId !== 'all') query.typeId = toUuid(typeId);
  const json = await get(API_ESERVICES, query, { cache: { enabled: true } });
  return {
    services: Array.isArray(json?.services) ? json.services : [],
    totalCount: json?.totalCount != null ? Number(json.totalCount) : null,
  };
}

export async function fetchEServices() {
  const { services } = await fetchEServicesPaginated({ offset: 0, limit: 500 });
  return services;
}

export async function fetchReferentielTypeInfra() {
  const data = await get(API_TYPES_INFRASTRUCTURE, {}, { cache: { enabled: true } });
  return (Array.isArray(data) ? data : [])
    .map((t) => ({ id: t.id, name: str(t.name) }))
    .filter((t) => t.name);
}

export async function fetchInfrastructures() {
  const json = await get(API_INFRASTRUCTURES, {}, { cache: { enabled: false } });
  const items = Array.isArray(json?.items) ? json.items : [];
  return items.map((row) => ({
    id: row.id,
    type: row.type || 'zone',
    typeId: row.typeId ?? null,
    typeName: str(row.typeName),
    name: str(row.name),
    desc: str(row.desc),
    website: str(row.website),
    img: resolveFileUrl(row.img),
    regionSlug: str(row.regionSlug),
  }));
}

export async function fetchReferentielSecteursFull() {
  const data = await get(API_SECTEURS, {}, { cache: { enabled: true } });
  return (Array.isArray(data) ? data : []).map((t) => ({
    id: t.id,
    name: str(t.name),
    primeChart: Boolean(t.primeChart),
    primeTpme: Boolean(t.primeTpme),
    tourisme: Boolean(t.isTourisme ?? t.tourisme),
  }));
}

export function getDisplaySecteurs(terms) {
  if (!Array.isArray(terms)) return [];
  return terms.filter((t) => !t.primeChart && !t.primeTpme);
}

export async function fetchReferentielRegionsFull() {
  const data = await get(API_REGIONS, {}, { cache: { enabled: true } });
  return (Array.isArray(data) ? data : []).map((t) => ({
    id: t.id,
    name: str(t.name),
    slug: str(t.slug),
  }));
}

export async function fetchSimulateurCharteHero() {
  try {
    const data = await get(API_HERO_CHARTE, {}, { cache: { enabled: true } });
    return mapSimulateurHero(data);
  } catch {
    return null;
  }
}

export async function fetchSimulateurTpmeHero() {
  try {
    const data = await get(API_HERO_TPME, {}, { cache: { enabled: true } });
    return mapSimulateurHero(data);
  } catch {
    return null;
  }
}

function mapSimulateurHero(data) {
  if (!data || typeof data !== 'object' || !Object.keys(data).length) return null;
  const mapped = {
    kicker: str(data.kicker),
    title: str(data.title),
    accent: str(data.accent),
    description: str(data.description),
  };
  return mapped.kicker || mapped.title || mapped.accent || mapped.description ? mapped : null;
}
