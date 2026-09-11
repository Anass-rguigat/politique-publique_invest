/**
 * Regions for home page MoroccoRegionsSection — from API only (via ApiSectorsRegionsContext).
 * Numbers follow dashboard mapOrder when present.
 */

import { useMemo } from 'react';
import { useApiSectorsRegions } from '../../context/ApiSectorsRegionsContext';
import { MAP_REGION_ORDER } from '../../components/common/MoroccoMapReal';
import { normalizeRegionSlug } from '../../utils/regionSlugs';

export function useRegionsSection() {
  const { regionsContentRaw, regionsRaw, loading, error } = useApiSectorsRegions();

  const orderBySlug = useMemo(() => {
    const map = new Map();
    const regs = Array.isArray(regionsRaw) ? regionsRaw : [];
    if (regs.length) {
      const sorted = [...regs].sort((a, b) => {
        const ao = a.mapOrder != null ? Number(a.mapOrder) : 999;
        const bo = b.mapOrder != null ? Number(b.mapOrder) : 999;
        return ao - bo;
      });
      sorted.forEach((r, i) => {
        const slug = normalizeRegionSlug(r.slug || '');
        if (slug) map.set(slug, r.mapOrder != null ? Number(r.mapOrder) : i + 1);
      });
      return map;
    }
    MAP_REGION_ORDER.forEach((slug, i) => map.set(slug, i + 1));
    return map;
  }, [regionsRaw]);

  const regions = useMemo(() => {
    const raw = Array.isArray(regionsContentRaw) ? regionsContentRaw : [];
    const rows = raw.map((c, i) => {
      const slug = normalizeRegionSlug(c.slug || '');
      const mapIndex = orderBySlug.has(slug) ? orderBySlug.get(slug) - 1 : MAP_REGION_ORDER.indexOf(slug);
      return { slug, short: c.title || '', mapIndex, fallbackIdx: i };
    });
    rows.sort((a, b) => {
      if (a.mapIndex >= 0 && b.mapIndex >= 0) return a.mapIndex - b.mapIndex;
      if (a.mapIndex >= 0) return -1;
      if (b.mapIndex >= 0) return 1;
      return a.fallbackIdx - b.fallbackIdx;
    });
    return rows.map((r, i) => ({
      slug: r.slug,
      short: r.short,
      num: String(r.mapIndex >= 0 ? r.mapIndex + 1 : i + 1).padStart(2, '0'),
    }));
  }, [regionsContentRaw, orderBySlug]);

  const getRegionBySlug = useMemo(() => {
    const raw = Array.isArray(regionsContentRaw) ? regionsContentRaw : [];
    return (slug) => {
      const ns = normalizeRegionSlug(slug || '');
      const c = raw.find((r) => normalizeRegionSlug(r.slug || '') === ns);
      if (!c) return null;
      const rawStats = Array.isArray(c.stats) ? c.stats : [];
      const stats = rawStats.slice(0, 4).map((s) => ({
        label: String(s?.label ?? '').trim(),
        value: s?.value != null ? String(s.value).trim() : '',
      }));
      return {
        slug: normalizeRegionSlug(c.slug || ''),
        name: c.title || '',
        description: c.description || '',
        stats,
        regionId: c.regionId ?? null,
        sectors: [],
      };
    };
  }, [regionsContentRaw]);

  return {
    regions,
    getRegionBySlug,
    loading,
    error,
  };
}
