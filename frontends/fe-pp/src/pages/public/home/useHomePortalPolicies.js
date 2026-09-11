import { useEffect, useMemo, useState } from "react";
import { obsPublicFetch } from "../../../ims/obsApi";

const GREEN = "#006233";

export function mapPortalPolicyToVision(item) {
  const indicators = Array.isArray(item.indicators)
    ? item.indicators
    : Array.isArray(item.kpis)
      ? item.kpis
      : [];
  const ministry =
    item.ministryLabel ||
    item.ministry_label ||
    item.ministry?.label ||
    "";
  return {
    id: item.slug,
    name: item.title,
    tag: item.tag || "Politique",
    color: GREEN,
    description: item.description || "",
    ministere: ministry,
    horizon: item.strategicHorizon || item.strategic_horizon || "",
    href: item.href || "/politiques/domaines",
    indicateurs: indicators.map((ind) => ({
      label: ind.label,
      value: ind.value,
      annee: ind.year || ind.annee || "",
    })),
  };
}

function previewPolicyList(payload) {
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.policies)) return payload.policies;
  if (Array.isArray(payload)) return payload;
  return [];
}

export function useHomePortalPolicies() {
  const [policies, setPolicies] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    obsPublicFetch("/policies/preview", { noCache: true })
      .then((payload) => {
        if (cancelled) return;
        const list = previewPolicyList(payload);
        setPolicies(list);
        setCount(payload?.count ?? list.length);
      })
      .catch(() => {
        if (!cancelled) {
          setPolicies([]);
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

  const visionData = useMemo(() => policies.map(mapPortalPolicyToVision), [policies]);

  return { policies, visionData, count, loading };
}
