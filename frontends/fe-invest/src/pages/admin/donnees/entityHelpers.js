import { apiFetch } from "../../../admin/api";
import { mediaUrl } from "../../../admin/media";
import { clearAdminLookupsCache, loadAdminLookups } from "../_shared/adminLookups";

export const F = (key, label, type, extra = {}) => ({ key, label, type, ...extra });
export const S = (label) => ({ key: `section-${label}`, label, type: "section" });

export function getItemLabel(item, labelField = "title") {
  return item?.[labelField] || item?.name || item?.titre || item?.intituleProjet || item?.id || "—";
}

export function prepareFormFromItem(item, fields, emptyItem) {
  const next = { ...emptyItem(), ...item };
  for (const f of fields || []) {
    if (f.type === "checkbox") {
      const aliases = f.aliases || [];
      const raw = [f.key, ...aliases].map((k) => next[k]).find((v) => v !== undefined);
      next[f.key] = Boolean(raw);
    }
    if (f.type === "image") {
      const pathKey = f.pathKey || f.key;
      const imageKey = f.imageKey || `${pathKey}Preview`;
      const stored = next[pathKey] || next.heroImageUrl || next.fichierImage;
      if (stored) next[imageKey] = mediaUrl(stored);
    }
    if (f.type === "multiselect" && !Array.isArray(next[f.key])) {
      next[f.key] = [];
    }
  }
  if (next.heroImageUrl && !String(next.heroImageUrl).startsWith("http")) {
    next.heroImageUrl = mediaUrl(next.heroImageUrl);
  }
  return next;
}

export function buildSavePayload(form, fields, { lockPageType } = {}) {
  const payload = { ...form };
  if (payload.published === undefined) payload.published = true;
  for (const f of fields || []) {
    if (f.type === "checkbox") payload[f.key] = Boolean(form[f.key]);
    if (f.type === "image") {
      const pathKey = f.pathKey || f.key;
      const imageKey = f.imageKey || `${pathKey}Preview`;
      delete payload[imageKey];
      // Keep a single write path: aliases like imageUrl overwrite fichierImage if sent after it.
      if (pathKey === "fichierImage" || pathKey === "heroImageUrl") {
        delete payload.imageUrl;
        delete payload.heroImageUrl;
      }
    }
    if (f.type === "section") delete payload[f.key];
  }
  // Strip read/display aliases that map to the same DB column as fichierImage / hero images.
  delete payload.imageUrl;
  delete payload.heroImageUrl;
  delete payload.fichierImagePreview;
  delete payload.heroImageUrlPreview;
  if (lockPageType) payload.pageType = lockPageType;
  return payload;
}

export async function loadEntityList(endpoint, pageTypeFilter) {
  const data = await apiFetch(`/admin/donnees/${endpoint}`);
  let list = Array.isArray(data) ? data : [];
  if (pageTypeFilter) list = list.filter((item) => item.pageType === pageTypeFilter);
  return list;
}

export async function loadLookupsForForm() {
  return loadAdminLookups();
}

export function afterMutation() {
  clearAdminLookupsCache();
}
