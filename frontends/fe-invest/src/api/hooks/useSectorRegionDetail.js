/**
 * Hooks to load sector and region detail from backend (secteurs_content, region_content)
 * and to compute dynamic blocks from projets (count, regions, subsectors, projects list).
 * Navbar secteurs/regions come from ApiSectorsRegionsContext (API only, no static fallback).
 */

import { useState, useEffect } from 'react';
import {
  getApiBase,
  fetchProjetsPaginated,
  fetchProjetsCountBySector,
  fetchProjetsCountByRegion,
  fetchReferentielSecteursFull,
  fetchReferentielRegionsFull,
  getDisplaySecteurs,
} from '../contentApi';
import { useApiSectorsRegions } from '../../context/ApiSectorsRegionsContext';
import { normalizeRegionSlug } from '../../utils/regionSlugs';
import { normalizeSectorSlug } from '../../utils/sectorSlugs';
import { usePortailRefresh } from '../../hooks/usePortailRefresh';

// Opportunités preview cards (6) — project list uses server-side FilteredProjectsSection.
const PROJECTS_PREVIEW_SIZE = 6;

/**
 * Secteurs and regions for navbar — from API only (via ApiSectorsRegionsContext).
 * Returns { secteurs: [{ title, slug }], regions: [{ slug, title }], loading }.
 */
export function useNavbarSecteursRegions() {
  const { sectorsForNavbar, regions, loading } = useApiSectorsRegions();
  return {
    secteurs: sectorsForNavbar,
    regions,
    loading,
  };
}

/**
 * Convert normalized projet to card shape { title, description, amount, id } for layout.
 */
function projetToCard(p) {
  return {
    id: p.id,
    title: (p.intitule_projet || p.reference_projet || '').trim() || 'Projet',
    description: (p.description || '').slice(0, 200) + ((p.description || '').length > 200 ? '…' : ''),
    amount: (p.montant_investissement || p.ca_investissement || '').trim() || null,
  };
}

/**
 * Load sector by slug from API only (context secteursContentRaw). No static fallback.
 */
export function useSectorDetail(slug) {
  const { secteursContentRaw, loading: contextLoading } = useApiSectorsRegions();
  const [portailTick, setPortailTick] = useState(0);
  const [state, setState] = useState({
    sector: null,
    allSectors: [],
    loading: true,
    error: null,
  });

  usePortailRefresh(() => setPortailTick((t) => t + 1));

  useEffect(() => {
    if (!slug) {
      setState({ sector: null, allSectors: [], loading: false, error: null });
      return;
    }
    if (!getApiBase()) {
      setState({ sector: null, allSectors: [], loading: false, error: null });
      return;
    }
    if (contextLoading) {
      setState((s) => ({ ...s, loading: true, error: null }));
      return;
    }

    const content = (secteursContentRaw || []).find(
      (s) => normalizeSectorSlug(s.slug) === normalizeSectorSlug(slug)
    );
    if (!content) {
      setState({ sector: null, allSectors: [], loading: false, error: null });
      return;
    }

    // Affichage immédiat : secteur visible tout de suite, référentiel + projets en arrière-plan
    const sectorInitial = {
      ...content,
      name: content.title,
      regions: [],
      subsectors: [],
      strengths: [],
      opportunitiesCount: null,
      opportunities: [],
      stats: content.stats,
      ecosystem: null,
    };
    setState({ sector: sectorInitial, allSectors: [], loading: false, error: null });

    let cancelled = false;

    const applySectorPreview = (sectorProjects, totalCount) => {
      if (cancelled) return;
      const regions = [...new Set(sectorProjects.map((p) => p.region).filter(Boolean))];
      const subsectors = [...new Set(sectorProjects.map((p) => p.sous_secteur).filter(Boolean))];
      const opportunitiesAsCards = sectorProjects.slice(0, PROJECTS_PREVIEW_SIZE).map(projetToCard);
      setState((prev) => ({
        ...prev,
        sector: prev.sector
          ? {
              ...prev.sector,
              regions,
              subsectors,
              strengths: subsectors,
              opportunitiesCount: totalCount ?? sectorProjects.length,
              opportunities: opportunitiesAsCards,
            }
          : prev.sector,
      }));
    };

    const loadSectorPreview = async () => {
      if (cancelled) return;
      try {
        if (content.secteurId) {
          const { projects, totalCount } = await fetchProjetsPaginated({
            offset: 0,
            limit: PROJECTS_PREVIEW_SIZE,
            sectorId: content.secteurId,
          });
          if (cancelled) return;
          applySectorPreview(Array.isArray(projects) ? projects : [], totalCount);
          return;
        }
        applySectorPreview([], 0);
      } catch (_) {
        if (!cancelled) applySectorPreview([], 0);
      }
    };

    (async () => {
      try {
        if (content.secteurId) {
          // Fast count for opportunitiesCount
          fetchProjetsCountBySector(content.secteurId).then((count) => {
            if (cancelled) return;
            if (count == null) return;
            setState((prev) => ({
              ...prev,
              sector: prev.sector
                ? {
                    ...prev.sector,
                    opportunitiesCount: prev.sector.opportunitiesCount || count,
                  }
                : prev.sector,
            }));
          });
        }

        // Lancer la requête projets en parallèle du référentiel pour afficher les cartes plus tôt.
        loadSectorPreview();

        const referentielSecteurs = await fetchReferentielSecteursFull();
        if (cancelled) return;

        const displaySecteurs = getDisplaySecteurs(referentielSecteurs || []).filter((s) => s.slug !== content.slug);
        setState((prev) => ({ ...prev, allSectors: displaySecteurs }));
      } catch (err) {
        if (!cancelled) {
          setState({
            sector: null,
            allSectors: [],
            loading: false,
            error: err?.message || 'Erreur chargement secteur',
          });
        }
      }
    })();

    return () => { cancelled = true; };
  }, [slug, contextLoading, secteursContentRaw, portailTick]);

  const loading = contextLoading || state.loading;
  return { ...state, loading };
}

/**
 * Load region by slug from API only (context regionsContentRaw). No static fallback.
 */
export function useRegionDetail(slug) {
  const { regionsContentRaw, secteursContentRaw, loading: contextLoading } = useApiSectorsRegions();
  const [portailTick, setPortailTick] = useState(0);
  const [state, setState] = useState({
    region: null,
    otherRegions: [],
    loading: true,
    error: null,
  });

  usePortailRefresh(() => setPortailTick((t) => t + 1));

  useEffect(() => {
    if (!slug) {
      setState({ region: null, otherRegions: [], loading: false, error: null });
      return;
    }
    if (!getApiBase()) {
      setState({ region: null, otherRegions: [], loading: false, error: null });
      return;
    }
    if (contextLoading) {
      setState((s) => ({ ...s, loading: true, error: null }));
      return;
    }

    const ns = normalizeRegionSlug(slug);
    const content = (regionsContentRaw || []).find((r) => normalizeRegionSlug(r.slug || '') === ns);
    if (!content) {
      setState({ region: null, otherRegions: [], loading: false, error: null });
      return;
    }

    // Affichage immédiat : région visible tout de suite, référentiel + projets en arrière-plan
    const sectorImages = {};
    (secteursContentRaw || []).forEach((s) => {
      if (s.secteurName && s.heroImage) sectorImages[s.secteurName] = s.heroImage;
    });
    const regionInitial = {
      ...content,
      name: content.title,
      sectors: [],
      sectorImages,
      opportunitiesCount: null,
      opportunities: [],
      stats: content.stats,
      ecosystem: null,
    };
    setState({ region: regionInitial, otherRegions: [], loading: false, error: null });

    let cancelled = false;

    const applyRegionPreview = (regionProjects, totalCount) => {
      if (cancelled) return;
      const sectors = [...new Set(regionProjects.map((p) => p.secteur_unifie || p.secteur).filter(Boolean))];
      const opportunitiesAsCards = regionProjects.slice(0, PROJECTS_PREVIEW_SIZE).map(projetToCard);
      setState((prev) => ({
        ...prev,
        region: prev.region
          ? {
              ...prev.region,
              sectors,
              opportunitiesCount: totalCount ?? regionProjects.length,
              opportunities: opportunitiesAsCards,
            }
          : prev.region,
      }));
    };

    const loadRegionPreview = async () => {
      if (cancelled) return;
      try {
        if (content.regionId) {
          const { projects, totalCount } = await fetchProjetsPaginated({
            offset: 0,
            limit: PROJECTS_PREVIEW_SIZE,
            regionId: content.regionId,
          });
          if (cancelled) return;
          applyRegionPreview(Array.isArray(projects) ? projects : [], totalCount);
          return;
        }
        applyRegionPreview([], 0);
      } catch (_) {
        if (!cancelled) applyRegionPreview([], 0);
      }
    };

    (async () => {
      try {
        if (content.regionId) {
          fetchProjetsCountByRegion(content.regionId).then((count) => {
            if (cancelled) return;
            if (count == null) return;
            setState((prev) => ({
              ...prev,
              region: prev.region
                ? {
                    ...prev.region,
                    opportunitiesCount: prev.region.opportunitiesCount || count,
                  }
                : prev.region,
            }));
          });
        }

        loadRegionPreview();

        const referentielRegions = await fetchReferentielRegionsFull();
        if (cancelled) return;

        const otherRegions = (referentielRegions || []).filter((r) => r.slug !== content.slug);
        setState((prev) => ({ ...prev, otherRegions }));
      } catch (err) {
        if (!cancelled) {
          setState({
            region: null,
            otherRegions: [],
            loading: false,
            error: err?.message || 'Erreur chargement région',
          });
        }
      }
    })();

    return () => { cancelled = true; };
  }, [slug, contextLoading, regionsContentRaw, secteursContentRaw, portailTick]);

  const loading = contextLoading || state.loading;
  return { ...state, loading };
}
