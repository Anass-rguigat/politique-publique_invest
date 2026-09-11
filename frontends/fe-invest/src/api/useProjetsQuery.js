import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  fetchRegions,
  fetchDisplaySecteursWithIds,
  fetchPalierInvestissementTerms,
  fetchPalierEmploisTerms,
  fetchProjetsPaginated,
} from './contentApi';
import { PROJECTS_PER_PAGE } from '../features/opportunities/constants';
import { usePortailRefresh } from '../hooks/usePortailRefresh';

const EMPTY_FILTERS = {
  regionId: '',
  sectorId: '',
  search: '',
  palierInv: '',
  palierEmp: '',
};

let filterMetaCache = null;
let filterMetaInflight = null;

function clearFilterMetaCache() {
  filterMetaCache = null;
  filterMetaInflight = null;
}

async function loadFilterMetadata() {
  if (filterMetaCache) return filterMetaCache;
  if (!filterMetaInflight) {
    filterMetaInflight = Promise.all([
      fetchRegions(),
      fetchDisplaySecteursWithIds(),
      fetchPalierInvestissementTerms(),
      fetchPalierEmploisTerms(),
    ])
      .then(([regionsRes, sectorsRes, palierInvRes, palierEmpRes]) => {
        filterMetaCache = {
          regions: Array.isArray(regionsRes) ? regionsRes : [],
          sectors: Array.isArray(sectorsRes) ? sectorsRes : [],
          palierInvTerms: Array.isArray(palierInvRes) ? palierInvRes : [],
          palierEmpTerms: Array.isArray(palierEmpRes) ? palierEmpRes : [],
        };
        return filterMetaCache;
      })
      .finally(() => {
        filterMetaInflight = null;
      });
  }
  return filterMetaInflight;
}

/**
 * Server-side project catalogue: filters, search and pagination via /api/portail/projets.
 * @param {{ fixedSectorId?: string, fixedRegionId?: string }} options
 */
export function useProjetsQuery({ fixedSectorId = '', fixedRegionId = '' } = {}) {
  const [regions, setRegions] = useState(() => filterMetaCache?.regions ?? []);
  const [sectors, setSectors] = useState(() => filterMetaCache?.sectors ?? []);
  const [palierInvTerms, setPalierInvTerms] = useState(() => filterMetaCache?.palierInvTerms ?? []);
  const [palierEmpTerms, setPalierEmpTerms] = useState(() => filterMetaCache?.palierEmpTerms ?? []);
  const [projects, setProjects] = useState([]);
  const [totalCount, setTotalCount] = useState(null);
  const [metaLoading, setMetaLoading] = useState(!filterMetaCache);
  const [loadingPage, setLoadingPage] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [filters, setFiltersState] = useState(EMPTY_FILTERS);
  const [searchDebounced, setSearchDebounced] = useState('');
  const [cmsReloadKey, setCmsReloadKey] = useState(0);

  usePortailRefresh(() => {
    clearFilterMetaCache();
    setCmsReloadKey((k) => k + 1);
    setPage(1);
  });

  const setFilters = useCallback((next) => {
    setFiltersState((prev) => (typeof next === 'function' ? next(prev) : { ...prev, ...next }));
    setPage(1);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setSearchDebounced(filters.search || ''), 300);
    return () => clearTimeout(t);
  }, [filters.search]);

  const effectiveRegionId = fixedRegionId || filters.regionId;
  const effectiveSectorId = fixedSectorId || filters.sectorId;

  const hasActiveFilters =
  !!effectiveRegionId ||
  !!effectiveSectorId ||
  !!filters.palierInv ||
  !!filters.palierEmp ||
  !!searchDebounced;

  useEffect(() => {
    let cancelled = false;
    if (cmsReloadKey > 0) clearFilterMetaCache();
    if (!filterMetaCache) setMetaLoading(true);

    (async () => {
      try {
        const meta = await loadFilterMetadata();
        if (cancelled) return;
        setRegions(meta.regions);
        setSectors(meta.sectors);
        setPalierInvTerms(meta.palierInvTerms);
        setPalierEmpTerms(meta.palierEmpTerms);
      } catch (e) {
        if (!cancelled) setError(e);
      } finally {
        if (!cancelled) setMetaLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [cmsReloadKey]);

  useEffect(() => {
    let cancelled = false;
    setLoadingPage(true);
    setError(null);
    const offset = (page - 1) * PROJECTS_PER_PAGE;
    (async () => {
      try {
        const res = await fetchProjetsPaginated({
          offset,
          limit: PROJECTS_PER_PAGE,
          regionId: effectiveRegionId || undefined,
          sectorId: effectiveSectorId || undefined,
          palierInv: filters.palierInv || undefined,
          palierEmp: filters.palierEmp || undefined,
          search: searchDebounced || undefined,
        });
        if (cancelled) return;
        setProjects(res.projects || []);
        setTotalCount(res.totalCount);
      } catch (e) {
        if (!cancelled) {
          setError(e);
          setProjects([]);
          setTotalCount(0);
        }
      } finally {
        if (!cancelled) setLoadingPage(false);
      }
    })();
    return () => { cancelled = true; };
  }, [
    page,
    effectiveRegionId,
    effectiveSectorId,
    filters.palierInv,
    filters.palierEmp,
    searchDebounced,
    cmsReloadKey,
  ]);

  const palierInvOptions = useMemo(() => {
    if (palierInvTerms.length > 0) {
      return [{ value: '', label: 'Tous paliers' }, ...palierInvTerms.map((t) => ({ value: t.id, label: t.name }))];
    }
    return [{ value: '', label: 'Tous paliers' }];
  }, [palierInvTerms]);

  const palierEmpOptions = useMemo(() => {
    if (palierEmpTerms.length > 0) {
      return [{ value: '', label: 'Tous paliers' }, ...palierEmpTerms.map((t) => ({ value: t.id, label: t.name }))];
    }
    return [{ value: '', label: 'Tous paliers' }];
  }, [palierEmpTerms]);

  const totalProjectsCount = !hasActiveFilters && page === 1 ? totalCount : null;

  return {
    regions,
    sectors,
    projects,
    totalCount,
    totalProjectsCount,
    loading: metaLoading && projects.length === 0,
    loadingPage,
    error,
    page,
    setPage,
    filters,
    setFilters,
    palierInvOptions,
    palierEmpOptions,
    fixedSectorId,
    fixedRegionId,
  };
}
