import { apiFetch } from "./api";

const API_BASE = import.meta.env.VITE_IMS_API_URL || "http://localhost:5000/api";

export async function obsPublicFetch(path, { year, noCache = false } = {}) {
  const params = new URLSearchParams();
  if (year != null) params.set("year", String(year));
  if (noCache) params.set("_", String(Date.now()));
  const qs = params.toString() ? `?${params.toString()}` : "";
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);
  let res;
  try {
    res = await fetch(`${API_BASE}/obs/public${path}${qs}`, {
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || res.statusText || "Erreur portail public");
  }
  return res.json();
}

export function obsAdminFetch(path, options = {}) {
  return apiFetch(`/obs/admin${path}`, options);
}

/** Recharge uniquement la fiche PNE (national + carte régionale) pour tests portail public. */
export async function obsSeedPneDemo() {
  return obsAdminFetch("/seed/pne-demo", { method: "POST" });
}

/** Téléverse un PDF pour une fiche politique (retourne file_path, file_name). */
export async function obsAdminUploadDocumentPdf(policyId, file) {
  const form = new FormData();
  form.append("file", file);
  // Must go through apiFetch so CSRF cookies (X-XSRF-TOKEN) are sent — BFF rejects otherwise (403).
  return apiFetch(`/obs/admin/policies/${policyId}/documents/upload`, {
    method: "POST",
    body: form,
  });
}

export function obsPublicDocumentFileUrl(documentId, version) {
  if (!documentId) return "";
  const base = `${API_BASE}/obs/public/documents/${documentId}/file`;
  return version ? `${base}?v=${encodeURIComponent(String(version))}` : `${base}?v=${Date.now()}`;
}

export function obsPublicNewsImageUrl(itemId, version) {
  if (!itemId) return "";
  const base = `${API_BASE}/obs/public/news/${itemId}/image`;
  return version ? `${base}?v=${encodeURIComponent(String(version))}` : `${base}?v=${Date.now()}`;
}

export function obsPublicNewsDocumentUrl(itemId, version) {
  if (!itemId) return "";
  const base = `${API_BASE}/obs/public/news/${itemId}/document`;
  return version ? `${base}?v=${encodeURIComponent(String(version))}` : `${base}?v=${Date.now()}`;
}

export function obsPublicPortalAssetUrl(storedPath) {
  if (!storedPath) return "";
  const normalized = String(storedPath).replace(/^\//, "");
  if (normalized.startsWith("portal-content/")) {
    return `${API_BASE}/obs/public/page-content/asset?path=${encodeURIComponent(normalized)}`;
  }
  return "";
}

/** Téléverse une image CMS (logo, fond hero, etc.). */
export async function obsAdminUploadPortalAsset(pageKey, assetKey, file) {
  const form = new FormData();
  form.append("file", file);
  return apiFetch(`/obs/admin/page-content/${pageKey}/assets/${assetKey}`, {
    method: "POST",
    body: form,
  });
}

/** Multipart admin (FormData) — CSRF + session cookies via apiFetch. */
export async function obsAdminFetchMultipart(path, formData, { method = "POST" } = {}) {
  return apiFetch(`/obs/admin${path}`, { method, body: formData });
}
