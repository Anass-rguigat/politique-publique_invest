import { io } from "socket.io-client";

function resolveApiBase() {
  const configured = (import.meta.env.VITE_IMS_API_URL || import.meta.env.VITE_API_URL || "/pp/api").replace(
    /\/$/,
    "",
  );
  if (configured.endsWith("/api")) return configured;
  return `${configured}/api`;
}

const API_BASE = resolveApiBase();

/** Docker/production: same-origin via nginx `/socket.io/` when env is empty. Dev: native :5097. */
function resolveSocketUrl() {
  const raw = import.meta.env.VITE_IMS_SOCKET_URL;
  if (raw !== undefined && raw !== null && String(raw).trim() !== "") {
    return String(raw).replace(/\/$/, "");
  }
  if (import.meta.env.DEV) {
    return "http://localhost:5097";
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return "http://localhost:5097";
}

const SOCKET_URL = resolveSocketUrl();

let socket;
let reconnectTimer = 0;
let backoffMs = 1500;

async function fetchSocketToken() {
  const res = await fetch(`${API_BASE}/auth/socket-token`, {
    credentials: "include",
    headers: { Accept: "application/json" },
    redirect: "manual",
  });
  if (!res.ok || res.type === "opaqueredirect") {
    throw new Error("socket_token_unavailable");
  }
  const data = await res.json();
  const token = data?.token || "";
  if (!token) throw new Error("socket_token_empty");
  return token;
}

function applyAuth(token) {
  if (!socket) return;
  socket.auth = { token };
  socket.io.opts.query = { token };
}

function scheduleReconnect() {
  if (!socket || socket.connected) return;
  window.clearTimeout(reconnectTimer);
  reconnectTimer = window.setTimeout(() => {
    void connectWithToken();
  }, backoffMs);
  backoffMs = Math.min(backoffMs * 2, 8000);
}

async function connectWithToken() {
  try {
    const token = await fetchSocketToken();
    backoffMs = 1500;
    applyAuth(token);
    if (socket && !socket.connected) socket.connect();
  } catch {
    scheduleReconnect();
  }
}

export function getSocket() {
  if (socket) return socket;

  socket = io(SOCKET_URL, {
    autoConnect: false,
    withCredentials: false,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 6,
    reconnectionDelay: 1500,
    timeout: 4000,
    path: "/socket.io/",
  });

  socket.io.on("reconnect_attempt", () => {
    fetchSocketToken()
      .then(applyAuth)
      .catch(() => {});
  });

  void connectWithToken();
  return socket;
}

export function disconnectSocket() {
  window.clearTimeout(reconnectTimer);
  if (!socket) return;
  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
}
