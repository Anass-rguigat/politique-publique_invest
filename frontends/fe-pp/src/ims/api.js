/** IMS API — cookie session via BFF. No access/refresh tokens in browser storage. */

function resolveApiBase() {
  const configured = (import.meta.env.VITE_IMS_API_URL || import.meta.env.VITE_API_URL || "/pp/api").replace(
    /\/$/,
    ""
  );
  if (configured.endsWith("/api")) return configured;
  return `${configured}/api`;
}

const API_BASE = resolveApiBase();
const LOGIN_URL =
  import.meta.env.VITE_BFF_LOGIN_URL ||
  "http://localhost:8080/pp/oauth2/authorization/keycloak";
const LOGOUT_URL =
  import.meta.env.VITE_BFF_LOGOUT_URL ||
  "http://localhost:8080/pp/api/auth/logout";

let refreshInFlight = null;
let recoverInFlight = null;

function readCookie(name) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/([.$?*|{}()[\]\\/+^])/g, "\\$1")}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function csrfHeaders(extra = {}) {
  const headers = { ...extra };
  const xsrf = readCookie("XSRF-TOKEN");
  if (xsrf) {
    headers["X-CSRF-TOKEN"] = xsrf;
    headers["X-XSRF-TOKEN"] = xsrf;
  }
  return headers;
}

/** @deprecated No-op — tokens never stored in the browser. */
export function setAccessToken() {}
export function getAccessToken() {
  return null;
}

export function getLoginUrl() {
  return LOGIN_URL;
}
export function getLogoutUrl() {
  return LOGOUT_URL;
}

/**
 * Ask the BFF to refresh the Keycloak access token in the server session.
 * Deduplicates concurrent callers.
 */
export async function refreshSession() {
  if (!refreshInFlight) {
    refreshInFlight = (async () => {
      try {
        const res = await fetch(`${API_BASE}/me`, {
          credentials: "include",
          headers: { Accept: "application/json" },
          redirect: "manual",
        });
        if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) {
          return { ok: false };
        }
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

export async function pingSession() {
  try {
    const res = await fetch(`${API_BASE}/auth/keepalive`, {
      credentials: "include",
      headers: { Accept: "application/json" },
      redirect: "manual",
    });
    if (res.type === "opaqueredirect" || (res.status >= 300 && res.status < 400)) {
      return { ok: false };
    }
    if (!res.ok) return { ok: false };
    const data = await res.json().catch(() => ({}));
    return { ok: Boolean(data?.ok), data };
  } catch {
    return { ok: false };
  }
}

function silentCallbackUrl() {
  if (typeof window === "undefined") return "/ims/silent-callback";
  return `${window.location.origin}/ims/silent-callback`;
}

function silentReauthIframe() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.resolve(false);
  }
  return new Promise((resolve) => {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("title", "session");
    iframe.setAttribute("aria-hidden", "true");
    iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms");
    iframe.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
    const url = new URL(LOGIN_URL, window.location.origin);
    url.searchParams.set("silent", "1");
    url.searchParams.set("returnTo", silentCallbackUrl());

    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener("message", onMsg);
      iframe.remove();
      resolve(ok);
    };
    const onMsg = (event) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "ims-silent-ok") finish(true);
      if (event.data?.type === "ims-silent-fail") finish(false);
    };
    const timer = window.setTimeout(() => finish(false), 3000);
    window.addEventListener("message", onMsg);
    iframe.src = url.toString();
    document.body.appendChild(iframe);
  });
}

/**
 * Renew the BFF session in the background (refresh token, then silent SSO if needed).
 * Does not show a login screen while Keycloak SSO is still valid.
 */
export async function recoverSession() {
  if (recoverInFlight) return recoverInFlight;
  recoverInFlight = (async () => {
    const ping = await refreshSession();
    if (ping.ok) return true;
    const silent = await silentReauthIframe();
    if (!silent) return false;
    const again = await refreshSession();
    return again.ok;
  })().finally(() => {
    recoverInFlight = null;
  });
  return recoverInFlight;
}

/** @deprecated Prefer refreshSession — kept for obsApi compatibility. */
export async function refreshAccessToken() {
  const result = await refreshSession();
  return result.ok;
}

function redirectToLogin() {
  if (typeof window === "undefined") return;
  window.location.href = LOGIN_URL;
}

async function executeFetch(path, options = {}) {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const method = (options.method || "GET").toUpperCase();
  const headers = csrfHeaders({ ...(options.headers || {}) });

  if (!isFormData && !headers["Content-Type"] && options.body != null && typeof options.body === "string") {
    headers["Content-Type"] = "application/json";
  }

  let normalized = path;
  if (path === "/auth/me") normalized = "/me";
  if (path === "/auth/login") {
    redirectToLogin();
    return new Promise(() => {});
  }
  if (path === "/auth/logout") {
    normalized = "/auth/logout";
  }
  if (path === "/auth/last-connection") {
    return { meta: {} };
  }
  if (path === "/auth/refresh") {
    const recovered = await recoverSession();
    return { ok: recovered };
  }

  const response = await fetch(`${API_BASE}${normalized}`, {
    ...options,
    method,
    headers,
    credentials: "include",
    cache: options.cache || "no-store",
    redirect: options.redirect || (normalized === "/me" || normalized === "/csrf" ? "manual" : "follow"),
  });

  if (response.type === "opaqueredirect" || (response.status >= 300 && response.status < 400)) {
    if (path === "/auth/logout") {
      return { message: "Logged out (client-forced)" };
    }
    const e = new Error("unauthorized");
    e.status = 401;
    throw e;
  }

  if (!response.ok) {
    if (path === "/auth/logout") {
      return { message: "Logged out (client-forced)" };
    }
    const err = await response.json().catch(() => ({ error: "Request failed" }));
    const details =
      err.details && typeof err.details === "object" ? JSON.stringify(err.details) : err.details;
    const msg = err.error || err.message || "Request failed";
    const e = new Error(details ? `${msg}: ${details}` : msg);
    e.status = response.status;
    e.code = err.code;
    e.fieldErrors = err.fieldErrors;
    throw e;
  }

  const ct = response.headers.get("Content-Type") || "";
  if (ct.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

export async function apiFetch(path, options = {}) {
  try {
    return await executeFetch(path, options);
  } catch (err) {
    if (err?.status === 401 && !options._authRetried && path !== "/me" && path !== "/csrf" && path !== "/meta/me") {
      throw err;
    }
    throw err;
  }
}
