import { useState, useEffect, useCallback } from 'react';
import { get } from '../../../api/client';
import { API_REGLEMENTATIONS_DOCUMENTS } from '../../../api/endpoints';
import { usePortailRefresh } from '../../../hooks/usePortailRefresh';

export function useReglementationsDocuments() {
  const [tabs, setTabs] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDocuments = useCallback(() => {
    get(API_REGLEMENTATIONS_DOCUMENTS, { nocache: 1 }, { cache: { enabled: false } })
      .then((data) => {
        if (data && Array.isArray(data.tabs) && data.tabs.length) setTabs(data.tabs);
        else setTabs([]);
      })
      .catch(() => setTabs([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    get(API_REGLEMENTATIONS_DOCUMENTS, { nocache: 1 }, { cache: { enabled: false } })
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.tabs) && data.tabs.length) {
          setTabs(data.tabs);
        } else if (!cancelled) {
          setTabs([]);
        }
      })
      .catch(() => {
        if (!cancelled) setTabs([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  usePortailRefresh(fetchDocuments);

  return { tabs, loading, fetchDocuments };
}
