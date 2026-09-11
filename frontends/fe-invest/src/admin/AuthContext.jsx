import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { apiFetch, getLoginUrl, getLogoutUrl } from "./api";

const AuthContext = createContext(null);

function mapBffUser(data) {
  if (!data || !data.authenticated) return null;
  return {
    username: data.username,
    email: data.email,
    fullName: data.name || data.username,
    role: "ADMIN",
    authorities: data.authorities || [],
    realm: data.realm,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      setLoading(true);
      try {
        await apiFetch("/csrf").catch(() => null);
        const data = await apiFetch("/me");
        if (!cancelled) setUser(mapBffUser(data));
      } catch {
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void bootstrap();
    return () => { cancelled = true; };
  }, []);

  const login = useCallback(async () => {
    window.location.href = getLoginUrl();
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    window.location.assign(getLogoutUrl());
  }, []);

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
