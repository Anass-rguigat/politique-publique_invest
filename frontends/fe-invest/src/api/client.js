/**
 * Single API client for the app. All requests go to Spring Boot CMS (VITE_API_URL).
 * Consistent timeout, error handling, JSON parsing. Request deduplication for GET.
 */

const DEFAULT_TIMEOUT_MS = 25000;

/** In-flight GET requests: same URL → same promise (deduplication). */
const inFlight = new Map();

/**
 * In-memory GET response cache.
 * Key: full URL (incl. query). Value: { exp: number, data: unknown }
 */
const responseCache = new Map();

export function clearResponseCache(whereFn) {
  if (typeof whereFn !== "function") {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    try {
      if (whereFn(key)) responseCache.delete(key);
    } catch {
      // ignore predicate errors
    }
  }
}

/** API base URL (no trailing slash). Empty string = same-origin (Docker nginx). */
export const getApiBase = () => {
  const raw = import.meta.env.VITE_API_URL;
  if (raw === undefined || raw === null) {
    return "http://localhost:8080/invest";
  }
  return String(raw).replace(/\/$/, "");
};

function parseMaxAgeSeconds(cacheControl) {
  if (!cacheControl) return null;
  const m = String(cacheControl).match(/max-age=(\d+)/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function buildUrl(path, query) {
  const base = getApiBase();
  const pathNorm = path.replace(/^\//, "");
  const url = base
    ? new URL(`${base}/${pathNorm}`)
    : new URL(`/${pathNorm}`, typeof window !== "undefined" ? window.location.origin : "http://localhost");
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v != null && v !== "") url.searchParams.set(k, String(v));
  });
  return url.toString();
}

/**
 * @param {string} path - Path without leading slash (e.g. "api/accords/data")
 * @param {{ method?: string, query?: Record<string, string|number>, body?: unknown, timeout?: number, cache?: { enabled?: boolean, ttlMs?: number } }} options
 * @returns {Promise<unknown>} Parsed JSON
 * @throws {ApiError} On HTTP error or API error body
 */
export async function request(path, options = {}) {
  const {
    method = "GET",
    query = {},
    body,
    timeout = DEFAULT_TIMEOUT_MS,
    cache = {},
  } = options;
  const url = buildUrl(path, query);

  const isGet = (method || "GET").toUpperCase() === "GET";
  const cacheEnabled = isGet && (cache.enabled ?? true);
  const now = Date.now();

  if (cacheEnabled) {
    const hit = responseCache.get(url);
    if (hit && hit.exp > now) return hit.data;
    if (hit) responseCache.delete(url);
  }

  if (isGet && inFlight.has(url)) {
    return inFlight.get(url);
  }

  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  const init = {
    method: method || "GET",
    signal: controller.signal,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body != null && { "Content-Type": "application/json" }),
    },
    ...(body != null && { body: JSON.stringify(body) }),
  };

  const doFetch = async () => {
    let res;
    try {
      res = await fetch(url, init);
    } catch (e) {
      clearTimeout(id);
      if (isGet) inFlight.delete(url);
      if (e.name === "AbortError") throw new ApiError("Request timeout", "timeout", null);
      throw new ApiError(e.message || "Network error", "network", null);
    }
    clearTimeout(id);
    if (isGet) inFlight.delete(url);

    let data;
    const ct = res.headers.get("Content-Type") || "";
    try {
      data = ct.includes("application/json") ? await res.json() : null;
    } catch {
      data = null;
    }

    if (!res.ok) {
      const detail =
        (data != null && data.detail != null ? data.detail : data != null && data.error != null ? data.error : res.statusText) ||
        "HTTP " + res.status;
      const code = (data != null && data.error != null) ? data.error : "error";
      throw new ApiError(detail, code, res.status);
    }

    if (data && typeof data === "object" && "error" in data && data.error) {
      throw new ApiError(data.detail || data.error, data.error, res.status);
    }

    // Cache successful GETs in-memory for instant repeat navigation.
    if (cacheEnabled) {
      const ttlMs =
        typeof cache.ttlMs === "number"
          ? Math.max(0, cache.ttlMs)
          : (() => {
              const maxAge = parseMaxAgeSeconds(res.headers.get("Cache-Control"));
              return maxAge != null ? maxAge * 1000 : 60_000; // default 60s
            })();
      responseCache.set(url, { exp: Date.now() + ttlMs, data });
    }

    return data;
  };

  const promise = doFetch();
  if (isGet) inFlight.set(url, promise);
  return promise;
}

export function get(path, query = {}, options = {}) {
  return request(path, { method: "GET", query, ...options });
}

export function post(path, body, options = {}) {
  return request(path, { method: "POST", body, ...options });
}

/** Error with code and status for UI handling */
export class ApiError extends Error {
  constructor(message, code = "error", status = null) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}
