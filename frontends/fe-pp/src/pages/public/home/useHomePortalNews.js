import { useEffect, useState } from "react";
import {
  obsPublicFetch,
  obsPublicNewsDocumentUrl,
  obsPublicNewsImageUrl,
} from "../../../ims/obsApi";

function mapNewsItem(item) {
  if (!item?.id) return item;
  const bust = item.updatedAt || item.updated_at || Date.now();
  return {
    ...item,
    imageUrl: obsPublicNewsImageUrl(item.id, bust),
    href:
      item.resourceType === "document"
        ? obsPublicNewsDocumentUrl(item.id, bust)
        : item.href || "#",
  };
}

export function useHomePortalNews() {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    obsPublicFetch("/news", { noCache: true })
      .then((payload) => {
        if (cancelled) return;
        const list = Array.isArray(payload?.items) ? payload.items.map(mapNewsItem) : [];
        setItems(list);
        setCount(payload?.count ?? list.length);
      })
      .catch(() => {
        if (!cancelled) {
          setItems([]);
          setCount(0);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { items, count, loading };
}
