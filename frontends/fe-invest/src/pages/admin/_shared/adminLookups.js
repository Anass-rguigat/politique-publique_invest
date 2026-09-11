import { apiFetch } from "../../../admin/api";

let lookupsCache = null;

export function clearAdminLookupsCache() {
  lookupsCache = null;
}

function toOptions(rows, labelKeys = ["name", "title", "label"]) {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => {
      if (row?.id == null || row.id === "") return null;
      let label = "";
      for (const k of labelKeys) {
        if (row[k]) {
          label = String(row[k]);
          break;
        }
      }
      const opt = { id: String(row.id), label: label || String(row.id) };
      if (row.regionId != null && row.regionId !== "") opt.regionId = String(row.regionId);
      return opt;
    })
    .filter(Boolean);
}

async function ensureKey(lookups, key, endpoint) {
  if (Array.isArray(lookups[key]) && lookups[key].length > 0) return;
  try {
    const rows = await apiFetch(`/admin/donnees/${endpoint}`);
    lookups[key] = toOptions(rows);
  } catch {
    if (!Array.isArray(lookups[key])) lookups[key] = [];
  }
}

/** Bank taxonomies from types-referentiel (same groupes as public financement filters). */
async function ensureBankTypeLookups(lookups) {
  const map = {
    institutionBancaire: "INSTITUTION_BANCAIRE",
    produitBancaire: "PRODUIT_BANCAIRE",
    typeBanque: "TYPE_BANQUE",
    typeProduitBancaire: "TYPE_PRODUIT_BANCAIRE",
  };
  const missing = Object.keys(map).filter((k) => !Array.isArray(lookups[k]) || lookups[k].length === 0);
  if (missing.length === 0) return;
  try {
    const rows = await apiFetch("/admin/donnees/types-referentiel");
    const list = Array.isArray(rows) ? rows : [];
    for (const [key, groupe] of Object.entries(map)) {
      if (Array.isArray(lookups[key]) && lookups[key].length > 0) continue;
      lookups[key] = toOptions(list.filter((r) => String(r.groupe || "").toUpperCase() === groupe));
    }
  } catch {
    for (const key of missing) {
      if (!Array.isArray(lookups[key])) lookups[key] = [];
    }
  }
}

export async function loadAdminLookups() {
  if (lookupsCache) return lookupsCache;
  let data = {};
  try {
    data = (await apiFetch("/admin/donnees/lookups")) || {};
  } catch {
    data = {};
  }
  await ensureKey(data, "secteurs", "secteurs");
  await ensureKey(data, "regions", "regions");
  await ensureKey(data, "branches", "branches");
  await ensureKey(data, "provinces", "provinces");
  await ensureKey(data, "procedures", "procedures");
  await ensureKey(data, "organisations", "organisations");
  await ensureKey(data, "paliersInvestissement", "paliers-investissement");
  await ensureKey(data, "paliersEmploi", "paliers-emploi");
  await ensureBankTypeLookups(data);
  if (!Array.isArray(data.secteursTpme) || data.secteursTpme.length === 0) {
    try {
      const rows = await apiFetch("/admin/donnees/secteurs");
      data.secteursTpme = toOptions(
        (Array.isArray(rows) ? rows : []).filter((r) => r.primeTpme === true)
      );
    } catch {
      data.secteursTpme = [];
    }
  }
  lookupsCache = data;
  return lookupsCache;
}

export function lookupLabel(lookups, key, id) {
  if (id == null || id === "") return "—";
  const opts = lookups?.[key] || [];
  const hit = opts.find((o) => String(o.id) === String(id));
  return hit?.label || String(id);
}
