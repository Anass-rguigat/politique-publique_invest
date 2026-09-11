/** Aligné sur backend `_ACCORDS_ORPHAN_PAYS_ID` */
export const ACCORDS_ORPHAN_PAYS_ID = '__accords_sans_pays__';

/**
 * @param {unknown} raw
 * @returns {{ countries: any[], meta: Record<string, number> | null }}
 */
export function parseAccordsDataResponse(raw) {
  if (Array.isArray(raw)) {
    return { countries: raw, meta: null };
  }
  if (raw && typeof raw === 'object' && Array.isArray(raw.countries)) {
    const m = raw.meta;
    return {
      countries: raw.countries,
      meta: m && typeof m === 'object' ? m : null,
    };
  }
  return { countries: [], meta: null };
}

/** Fallback si l’API renvoie encore un tableau sans meta (anciens caches). */
export function computeAccordsMetaFromCountries(countries) {
  if (!Array.isArray(countries) || countries.length === 0) return null;
  let paysReal = 0;
  const seenAccord = new Set();
  let rows = 0;
  let orphanRows = 0;
  for (const p of countries) {
    if (!p || typeof p !== 'object') continue;
    const accs = Array.isArray(p.accords) ? p.accords : [];
    if (accs.length === 0) continue;
    const isOrphan = String(p.id || '') === ACCORDS_ORPHAN_PAYS_ID;
    if (!isOrphan) paysReal += 1;
    for (const a of accs) {
      rows += 1;
      if (isOrphan) orphanRows += 1;
      const aid = String(a?.id || '').trim();
      if (aid) seenAccord.add(aid);
    }
  }
  return {
    paysWithAccordsCount: paysReal,
    uniqueAccordsCount: seenAccord.size,
    accordRowsTotal: rows,
    orphanRowsCount: orphanRows,
  };
}
