/** Année cochée « par défaut sur le portail public » dans la gestion admin. */
export function portalDefaultReferenceYear(years) {
  const list = Array.isArray(years) ? years : [];
  return list.find((y) => y.is_default) || list[0] || null;
}

export function portalDefaultReferenceYearId(years) {
  return portalDefaultReferenceYear(years)?.id ?? null;
}

export function referenceYearOptionLabel(y) {
  if (!y) return "";
  return y.is_default ? `${y.year} (par défaut)` : String(y.year);
}
