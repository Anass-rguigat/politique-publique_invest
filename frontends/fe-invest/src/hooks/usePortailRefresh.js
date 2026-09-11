/**
 * Refreshes CMS-backed data when the user returns to this tab.
 * Checks /api/portail/version once per visibility change — no background polling.
 */
import { useEffect } from 'react';
import { refreshPortailIfChanged } from '../api/contentApi';

export function usePortailRefresh(fetchFn) {
  useEffect(() => {
    const onVisible = async () => {
      if (document.visibilityState !== 'visible') return;
      const changed = await refreshPortailIfChanged();
      if (changed) fetchFn();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [fetchFn]);
}
