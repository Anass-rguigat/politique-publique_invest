/**
 * Single source of truth for sectors and regions from backend API.
 * Shows cached data instantly when valid; always revalidates on mount.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { getApiBase, fetchSecteursContent, fetchRegionContent, fetchRegions } from '../api/contentApi';
import { usePortailRefresh } from '../hooks/usePortailRefresh';

const CACHE_KEY = 'api_sectors_regions_v14';
const CACHE_TTL_MS = 15 * 60 * 1000;

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { t, data } = JSON.parse(raw);
    if (Date.now() - t > CACHE_TTL_MS) return null;
    return data;
  } catch {
    return null;
  }
}

function isCacheUsable(data) {
  if (!data || typeof data !== 'object') return false;
  const secteurs = data.secteursContentRaw;
  const regions = data.regionsContentRaw;
  return Array.isArray(secteurs) && secteurs.length > 0
    && Array.isArray(regions) && regions.length > 0;
}

function writeCache(data) {
  if (!isCacheUsable(data)) return;
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data }));
  } catch (_) {}
}

function applyData(setters, secteurs, regs) {
  setters.setSecteursContentRaw(secteurs);
  setters.setRegionsContentRaw(regs);
  setters.setSectorsForNavbar(secteurs.map((c) => ({ title: c.title || '', slug: c.slug || '' })));
  setters.setRegions(regs.map((c) => ({ slug: c.slug || '', title: c.title || '' })));
  setters.setSectorsForHome(
    secteurs.map((c, i) => ({
      slug: c.slug || '',
      num: String(i + 1).padStart(2, '0'),
      title: c.title || '',
      sub: (c.tagline || '').slice(0, 50),
      img: c.heroImage || '',
    }))
  );
}

function buildCachePayload(secteurs, regs, mapRegions = []) {
  return {
    sectorsForHome: secteurs.map((c, i) => ({
      slug: c.slug || '',
      num: String(i + 1).padStart(2, '0'),
      title: c.title || '',
      sub: (c.tagline || '').slice(0, 50),
      img: c.heroImage || '',
    })),
    sectorsForNavbar: secteurs.map((c) => ({ title: c.title || '', slug: c.slug || '' })),
    regions: regs.map((c) => ({ slug: c.slug || '', title: c.title || '' })),
    secteursContentRaw: secteurs,
    regionsContentRaw: regs,
    regionsRaw: mapRegions,
  };
}

const emptyState = {
  sectorsForHome: [],
  sectorsForNavbar: [],
  regions: [],
  secteursContentRaw: [],
  regionsContentRaw: [],
  regionsRaw: [],
};

const ApiSectorsRegionsContext = createContext({
  ...emptyState,
  loading: false,
  error: null,
});

export function ApiSectorsRegionsProvider({ children }) {
  const bootCacheRef = useRef(null);
  if (bootCacheRef.current === null) {
    const cached = readCache();
    bootCacheRef.current = isCacheUsable(cached) ? cached : false;
  }
  const bootCache = bootCacheRef.current === false ? null : bootCacheRef.current;
  const hadBootCacheRef = useRef(!!bootCache);

  const [sectorsForHome, setSectorsForHome] = useState(() => bootCache?.sectorsForHome ?? []);
  const [sectorsForNavbar, setSectorsForNavbar] = useState(() => bootCache?.sectorsForNavbar ?? []);
  const [regions, setRegions] = useState(() => bootCache?.regions ?? []);
  const [secteursContentRaw, setSecteursContentRaw] = useState(() => bootCache?.secteursContentRaw ?? []);
  const [regionsContentRaw, setRegionsContentRaw] = useState(() => bootCache?.regionsContentRaw ?? []);
  const [regionsRaw, setRegionsRaw] = useState(() => bootCache?.regionsRaw ?? []);
  const [loading, setLoading] = useState(() => !!getApiBase() && !bootCache);
  const [error, setError] = useState(null);

  const loadContent = useCallback(async () => {
    const base = getApiBase();
    if (!base) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [secteursContent, regionsContent, mapRegions] = await Promise.all([
        fetchSecteursContent(),
        fetchRegionContent(),
        fetchRegions({ forMap: true }).catch(() => []),
      ]);
      const secteurs = Array.isArray(secteursContent) ? secteursContent : [];
      const regs = Array.isArray(regionsContent) ? regionsContent : [];
      const mapRegs = Array.isArray(mapRegions) ? mapRegions : [];
      applyData(
        {
          setSecteursContentRaw,
          setRegionsContentRaw,
          setSectorsForNavbar,
          setRegions,
          setSectorsForHome,
        },
        secteurs,
        regs
      );
      setRegionsRaw(mapRegs);
      writeCache(buildCachePayload(secteurs, regs, mapRegs));
    } catch (err) {
      const isCmsDown = err?.status === 502 || err?.status === 503
        || err?.code === 'cms_unavailable' || err?.code === 'upstream_unavailable';
      setError(isCmsDown
        ? 'Contenu temporairement indisponible. Vérifiez que le CMS est démarré (voir backend /api/portail/health).'
        : (err?.message || 'API error'));
      if (!hadBootCacheRef.current) {
        setSectorsForHome([]);
        setSectorsForNavbar([]);
        setRegions([]);
        setSecteursContentRaw([]);
        setRegionsContentRaw([]);
        setRegionsRaw([]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContent();
  }, [loadContent]);

  const refreshFromCms = useCallback(() => {
    try {
      sessionStorage.removeItem(CACHE_KEY);
    } catch (_) {}
    hadBootCacheRef.current = false;
    void loadContent();
  }, [loadContent]);

  usePortailRefresh(refreshFromCms);

  const value = useMemo(
    () => ({
      sectorsForHome,
      sectorsForNavbar,
      regions,
      secteursContentRaw,
      regionsContentRaw,
      regionsRaw,
      loading,
      error,
    }),
    [sectorsForHome, sectorsForNavbar, regions, secteursContentRaw, regionsContentRaw, regionsRaw, loading, error]
  );

  return (
    <ApiSectorsRegionsContext.Provider value={value}>
      {children}
    </ApiSectorsRegionsContext.Provider>
  );
}

export function useApiSectorsRegions() {
  const ctx = useContext(ApiSectorsRegionsContext);
  if (!ctx) throw new Error('useApiSectorsRegions must be used inside ApiSectorsRegionsProvider');
  return ctx;
}
