import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiFetch, getLoginUrl, getLogoutUrl, pingSession } from "./api";

const AuthContext = createContext(null);

function mapBffUser(data) {
  if (!data || !data.authenticated) return null;
  const authorities = data.authorities || [];
  const role =
    authorities.find((a) => a === "ADMIN" || a === "CREATOR" || a === "VALIDATOR") ||
    authorities.find((a) => a.startsWith("ROLE_"))?.replace(/^ROLE_/, "") ||
    "CREATOR";
  return {
    id: data.sub,
    username: data.username,
    email: data.email,
    full_name: data.name || data.username,
    fullName: data.name || data.username,
    role,
    role_name: role,
    authorities,
    realm: data.realm,
    active: true,
  };
}

function mergeLocalProfile(sessionUser, profile) {
  if (!sessionUser || !profile) return sessionUser;
  return {
    ...sessionUser,
    id: profile.id ?? sessionUser.id,
    username: profile.username || sessionUser.username,
    email: profile.email || sessionUser.email,
    full_name: profile.full_name || sessionUser.full_name,
    fullName: profile.full_name || sessionUser.fullName,
    role: profile.role || sessionUser.role,
    role_name: profile.role || sessionUser.role_name,
    department_id: profile.department_id ?? null,
    department_name: profile.department_name ?? null,
    department_abbr: profile.department_abbr ?? null,
    active: profile.is_active !== false,
    is_active: profile.is_active !== false,
  };
}

async function loadSessionUser() {
  const data = await apiFetch("/me");
  const mapped = mapBffUser(data);
  if (!mapped) return null;
  try {
    const profile = await apiFetch("/meta/me");
    return mergeLocalProfile(mapped, profile);
  } catch {
    return mapped;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [lastConnection, setLastConnection] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const loading = !sessionReady;

  const refreshLastConnection = useCallback(async () => {
    /* Connection audit deferred to Phase 4 audit service */
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      try {
        const [data, profile] = await Promise.all([
          apiFetch("/me"),
          Promise.race([
            apiFetch("/meta/me").catch(() => null),
            new Promise((resolve) => window.setTimeout(() => resolve(null), 2500)),
          ]),
          apiFetch("/csrf").catch(() => null),
        ]);
        const mapped = mapBffUser(data);
        if (cancelled) return;
        const nextUser = mapped && profile ? mergeLocalProfile(mapped, profile) : mapped;
        setUser(nextUser);
        setSessionReady(true);
        if (mapped) {
          import("./socket")
            .then(({ getSocket }) => getSocket())
            .catch(() => {});
        }
      } catch {
        if (!cancelled) {
          setUser(null);
          setSessionReady(true);
        }
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    const KEEP_ALIVE_MS = 4 * 60 * 1000;
    let cancelled = false;
    const ping = () => {
      void (async () => {
        const alive = await pingSession();
        if (cancelled) return;
        if (!alive.ok) {
          setUser(null);
        }
      })();
    };
    const id = window.setInterval(ping, KEEP_ALIVE_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") ping();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [user]);

  const login = useCallback(async () => {
    window.location.href = getLoginUrl();
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      setUser(await loadSessionUser());
    } catch {
      /* ignore */
    }
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    setLastConnection(null);
    try {
      const { getSocket } = await import("./socket");
      getSocket().disconnect();
    } catch {
      /* no-op */
    }
    window.location.assign(getLogoutUrl());
  }, []);

  const value = useMemo(
    () => ({
      user,
      lastConnection,
      loading,
      sessionReady,
      login,
      logout,
      refreshUser,
      refreshLastConnection,
    }),
    [user, lastConnection, loading, sessionReady, login, logout, refreshUser, refreshLastConnection]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
