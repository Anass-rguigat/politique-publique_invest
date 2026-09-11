import { useCallback, useEffect, useState } from 'react';
import { usePortailRefresh } from './usePortailRefresh';

/**
 * Loads CMS hero data on the public site and mirrors previewData in CMS editors.
 */
export function usePageHero({ previewMode = false, previewData = null, fetchFn }) {
  const [heroData, setHeroData] = useState(null);
  const [loading, setLoading] = useState(!previewMode);

  const reload = useCallback(async () => {
    if (previewMode) return;
    setLoading(true);
    try {
      const data = await fetchFn();
      setHeroData(data ?? null);
    } catch {
      setHeroData(null);
    } finally {
      setLoading(false);
    }
  }, [previewMode, fetchFn]);

  useEffect(() => {
    if (previewMode) return undefined;
    void reload();
    return undefined;
  }, [previewMode, reload]);

  usePortailRefresh(() => {
    if (!previewMode) void reload();
  });

  return {
    data: previewMode ? previewData : heroData,
    loading: previewMode ? false : loading,
  };
}
