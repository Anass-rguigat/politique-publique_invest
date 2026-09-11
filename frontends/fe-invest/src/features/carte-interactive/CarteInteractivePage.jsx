import { useState, useRef } from 'react';
import HeroSection from './components/HeroSection';
import MapExplorerSection from './components/MapExplorerSection';

/* ══════════════════════════════════════════════════════
   GLOBAL CSS — fully responsive
══════════════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes ci2-scan { from { top: -2px; } to { top: calc(100% + 2px); } }
.ci2-scan { animation: ci2-scan 3.2s ease-in-out infinite; }

@keyframes ci2-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(0,98,51,0.4); }
  70%  { box-shadow: 0 0 0 8px rgba(0,98,51,0); }
  100% { box-shadow: 0 0 0 0 rgba(0,98,51,0); }
}
.ci2-pulse-dot { animation: ci2-pulse 2.4s ease-out infinite; }

.ci2-noise {
  position:absolute; inset:0; pointer-events:none; z-index:0; opacity:0.025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

.ci2-select {
  appearance: none; -webkit-appearance: none;
  width: 100%; padding: 10px 36px 10px 14px;
  border-radius: 10px; border: 1px solid rgba(15,23,42,0.18);
  background: #ffffff; color: #0f172a;
  font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 500;
  cursor: pointer; outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
  height: 44px; box-sizing: border-box;
}
.ci2-select:focus { border-color: rgba(0,98,51,0.35); box-shadow: 0 0 0 3px rgba(0,98,51,0.06); }

.ci2-card {
  background: #ffffff; border: 1px solid rgba(15,23,42,0.08);
  border-radius: 14px; overflow: hidden;
  transition: border-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease;
  cursor: default;
}
.ci2-card:hover {
  border-color: rgba(0,98,51,0.18);
  box-shadow: 0 8px 32px rgba(0,98,51,0.08), 0 2px 8px rgba(0,0,0,0.06);
  transform: translateY(-2px);
}

.ci2-grid-card {
  background: #ffffff; border: 1px solid rgba(15,23,42,0.08);
  border-radius: 18px; overflow: hidden;
  transition: border-color 0.25s, box-shadow 0.25s, transform 0.25s;
}
.ci2-grid-card:hover {
  border-color: rgba(0,98,51,0.18);
  box-shadow: 0 12px 40px rgba(0,98,51,0.08), 0 4px 12px rgba(0,0,0,0.06);
  transform: translateY(-4px);
}

.ci2-type-pill {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 14px; border-radius: 100px;
  border: 1px solid rgba(15,23,42,0.08); background: transparent;
  font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 600;
  letter-spacing: 0.04em; color: #0f172a;
  cursor: pointer; transition: all 0.18s ease; white-space: nowrap;
}
.ci2-type-pill:hover { border-color: rgba(0,98,51,0.22); background: rgba(0,98,51,0.06); color: #006233; }
.ci2-type-pill.active { border-color: rgba(0,98,51,0.35); background: rgba(0,98,51,0.08); color: #006233; }

.ci2-cards-scroll::-webkit-scrollbar { width: 3px; }
.ci2-cards-scroll::-webkit-scrollbar-thumb { background: rgba(0,98,51,0.18); border-radius: 3px; }
.ci2-cards-scroll::-webkit-scrollbar-track { background: transparent; }

/* Hero layout lives in HeroSection.jsx */

/* Desktop: side-by-side */
.ci2-map-cards-layout {
  display: flex;
  flex-direction: row;
  gap: 20px;
  align-items: flex-start;
}

/* Tablet / mobile: stack vertically — same pattern as MoroccoRegionsSection */
@media (max-width: 860px) {
  .ci2-map-cards-layout { flex-direction: column !important; gap: 16px; }
  .ci2-map-col          { flex: none !important; width: 100% !important; }
  .ci2-cards-col        { width: 100% !important; flex: 1 1 auto !important; }
  .ci2-cards-scroll     { max-height: 520px !important; }
  .ci2-infra-card-img   { width: 100px !important; min-width: 100px !important; }
}

/* ─── Responsive: filter bar ─── */
.ci2-filter-bar {
  display: flex;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  padding: 20px 24px;
  border-radius: 16px;
  border: 1px solid rgba(15,23,42,0.08);
  background: #ffffff;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  margin-bottom: clamp(1.5rem,3vw,2.5rem);
}

@media (max-width: 640px) {
  .ci2-filter-bar {
    flex-direction: column;
    align-items: stretch;
    padding: 16px;
    gap: 12px;
  }
  .ci2-filter-divider {
    display: none !important;
  }
  .ci2-filter-count {
    text-align: left !important;
    display: flex !important;
    align-items: center !important;
    gap: 10px !important;
    padding-top: 6px !important;
    border-top: 1px solid rgba(15,23,42,0.08) !important;
  }
  .ci2-filter-count-num {
    font-size: 1.6rem !important;
  }
}


/* ─── Responsive: section header ─── */
@media (max-width: 640px) {
  .ci2-section-header {
    flex-direction: column !important;
    align-items: flex-start !important;
    gap: 10px !important;
  }
}
`;

export default function CarteInteractivePage() {
  const explorerRef = useRef(null);
  const [pendingRegion, setPendingRegion] = useState(null);
  const handleExploreRegion = (slug) => {
    setPendingRegion(slug);
    setTimeout(() => { explorerRef?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  };
  return (
    <>
      <style>{CSS}</style>
      <div style={{ background: '#ffffff', minHeight: '100vh' }}>
        <HeroSection />
        <MapExplorerSection explorerRef={explorerRef} externalRegion={pendingRegion} onExternalRegionConsumed={() => setPendingRegion(null)} />
      </div>
    </>
  );
}