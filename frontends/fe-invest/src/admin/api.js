/** CMS API — cookie session via BFF. No access/refresh tokens in browser storage. */

function resolveAdminApiBase() {
  const configured = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
  if (configured === "/api" || configured.endsWith("/api")) {
    return configured;
  }
  return `${configured}/api`;
}

const API_BASE = resolveAdminApiBase();

let csrfCache = { token: null, parameterName: "_csrf", headerName: "X-CSRF-TOKEN", loadedAt: 0 };
let refreshInFlight = null;

async function ensureCsrf() {
  const freshMs = 10 * 60 * 1000;
  if (csrfCache.token && Date.now() - csrfCache.loadedAt < freshMs) {
    return csrfCache;
  }
  try {
    const res = await fetch(`${API_BASE}/csrf`, { credentials: "include", headers: { Accept: "application/json" } });
    if (res.ok) {
      const data = await res.json();
      csrfCache = {
        token: data.token,
        parameterName: data.parameterName || "_csrf",
        headerName: data.headerName || "X-CSRF-TOKEN",
        loadedAt: Date.now(),
      };
    }
  } catch {
    // leave cache empty — request may still succeed if CSRF ignored
  }
  return csrfCache;
}

function csrfHeaders(extra = {}, csrf = csrfCache) {
  const headers = { ...extra };
  if (csrf?.token) {
    headers["X-CSRF-TOKEN"] = csrf.token;
    headers["X-XSRF-TOKEN"] = csrf.token;
    if (csrf.headerName && csrf.headerName !== "X-CSRF-TOKEN") {
      headers[csrf.headerName] = csrf.token;
    }
  }
  return headers;
}

/** @deprecated No-op kept for compatibility — tokens never stored in the browser. */
export function setAccessToken() {}
export function getAccessToken() { return null; }
export function setRefreshToken() {}
export function getRefreshToken() { return null; }
export function clearAuthTokens() {
  csrfCache = { token: null, parameterName: "_csrf", headerName: "X-CSRF-TOKEN", loadedAt: 0 };
}

/**
 * Hit /me so the BFF refreshes the Keycloak access token into the session.
 * Deduplicates concurrent callers.
 */
export async function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(`${API_BASE}/me`, {
          credentials: "include",
          headers: { Accept: "application/json" },
        });
        if (!res.ok) return { ok: false };
        const data = await res.json().catch(() => ({}));
        return { ok: Boolean(data?.authenticated), data };
      } catch {
        return { ok: false };
      } finally {
        refreshInFlight = null;
      }
    })();
  }
  return refreshInFlight;
}

async function parseResponse(response) {
  // 204/205 have no body (parcours DELETE endpoints, etc.)
  if (response.status === 204 || response.status === 205) {
    if (!response.ok) {
      const err = new Error(`HTTP ${response.status}`);
      err.status = response.status;
      throw err;
    }
    return {};
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || data.error || `HTTP ${response.status}`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function executeFetch(path, options = {}) {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const method = (options.method || "GET").toUpperCase();
  const csrf = method === "GET" || method === "HEAD" || method === "OPTIONS"
    ? csrfCache
    : await ensureCsrf();
  const headers = csrfHeaders({ ...(options.headers || {}) }, csrf);

  if (!isFormData && !headers["Content-Type"] && options.body != null) {
    headers["Content-Type"] = "application/json";
  }

  const normalized = path === "/auth/me" ? "/me" : path;

  const response = await fetch(`${API_BASE}${normalized}`, {
    ...options,
    method,
    headers,
    credentials: "include",
  });

  return parseResponse(response);
}

export async function apiFetch(path, options = {}) {
  try {
    return await executeFetch(path, options);
  } catch (err) {
    if (err?.status === 401 && !options._authRetried && path !== "/me" && path !== "/csrf") {
      const refreshed = await refreshSession();
      if (refreshed.ok) {
        return executeFetch(path, { ...options, _authRetried: true });
      }
    }
    throw err;
  }
}

export async function apiUpload(path, formData) {
  const doUpload = async () => {
    const csrf = await ensureCsrf();
    const headers = csrfHeaders({}, csrf);
    const response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers,
      body: formData,
      credentials: "include",
    });
    return parseResponse(response);
  };

  try {
    return await doUpload();
  } catch (err) {
    if (err?.status === 401) {
      const refreshed = await refreshSession();
      if (refreshed.ok) {
        return doUpload();
      }
    }
    throw err;
  }
}

export function getLoginUrl() {
  return import.meta.env.VITE_BFF_LOGIN_URL
    || `${(import.meta.env.VITE_API_URL || "http://localhost:8080/invest").replace(/\/$/, "")}/oauth2/authorization/keycloak`;
}

export function getLogoutUrl() {
  return import.meta.env.VITE_BFF_LOGOUT_URL
    || `${(import.meta.env.VITE_API_URL || "http://localhost:8080/invest").replace(/\/$/, "")}/api/auth/logout`;
}

export { API_BASE };
