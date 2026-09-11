/**
 * Sectors for home page SectorsSection — from API only (via ApiSectorsRegionsContext).
 * No static fallback. Data is fetched once at app load for fast display.
 */

import { useApiSectorsRegions } from '../../context/ApiSectorsRegionsContext';

export function useSectorsSection() {
  const { sectorsForHome, loading, error } = useApiSectorsRegions();
  return {
    sectors: sectorsForHome,
    loading,
    error,
  };
}
