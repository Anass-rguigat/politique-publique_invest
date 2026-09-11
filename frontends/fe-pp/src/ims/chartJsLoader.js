import { useEffect, useState } from "react";
import Chart from "chart.js/auto";

/** Expose Chart globally for components that still use window.Chart. */
export function ensureChartJs() {
  if (typeof window === "undefined") return false;
  if (!window.Chart) {
    window.Chart = Chart;
  }
  return true;
}

ensureChartJs();

/** Ready once Chart.js is available (bundled, no CDN). */
export function useChartJsReady() {
  const [ready, setReady] = useState(() => ensureChartJs());

  useEffect(() => {
    setReady(ensureChartJs());
  }, []);

  return ready;
}
