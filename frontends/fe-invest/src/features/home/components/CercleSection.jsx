import { useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ROUTES } from '../../../config/paths';
import { useApiSectorsRegions } from '../../../context/ApiSectorsRegionsContext';

const GREEN = '#006233';
const DARK  = '#0f172a';

const DESC_MAX_LENGTH = 220;

const SECTORS = [
  {
    slug: 'sante',
    name: 'Healthcare & Medical',
    tag: 'High Priority',
    color: GREEN,
    cardBg1: 'rgba(0,98,51,0.06)',
    cardBg2: 'rgba(0,98,51,0.10)',
    desc: 'The Healthcare sector is one of the most attractive in Morocco, driven by sustained government investment and growing demand for modern medical infrastructure and services.',
    program: 'The program aims to restructure the health sector, enhancing its capabilities as an effective, integrated, value-based ecosystem centred on patient outcomes.',
    keyNumbers: [
      { val: '57$ BN', lbl: 'Government allocations for healthcare and social development.' },
      { val: '35%',    lbl: 'Targeted private sector share in healthcare by 2030.' },
      { val: '80 Yrs', lbl: 'Targeting a population life expectancy of 80 years by 2030.' },
    ],
    opps: [
      { name: 'Disposable Endoscopes', desc: 'Manufacturing facility to produce disposable endoscopes supplying regional and local markets.', amount: 'USD 44 Mn' },
      { name: 'Blood Filters',         desc: 'Manufacturing facility for blood filters to supply both regional and local markets.',           amount: 'USD 15 Mn' },
    ],
  },
  {
    slug: 'energie-renouvelables',
    name: 'Energy & Renewables',
    tag: 'Strategic Sector',
    color: GREEN,
    cardBg1: 'rgba(0,98,51,0.06)',
    cardBg2: 'rgba(0,98,51,0.10)',
    desc: 'Morocco is accelerating its transformation into a global clean energy powerhouse, combining solar expertise with large-scale renewable investment and green hydrogen.',
    program: 'The National Renewable Energy Program diversifies the energy mix through mega-scale projects, positioning Morocco as a net exporter of clean energy.',
    keyNumbers: [
      { val: '52%',   lbl: 'Target renewable energy share in the national mix by 2030.' },
      { val: '$30B',  lbl: 'Planned energy sector investment portfolio through 2030.' },
      { val: '9.5GW', lbl: 'Solar capacity target under the national renewable program.' },
    ],
    opps: [
      { name: 'Solar Manufacturing',  desc: 'Domestic solar panel manufacturing to meet growing regional demand and reduce imports.',   amount: 'USD 180 Mn' },
      { name: 'Green Hydrogen Plant', desc: 'Electrolysis-based green hydrogen production targeting industrial and export markets.',     amount: 'USD 320 Mn' },
    ],
  },
  {
    slug: 'digital-tech',
    name: 'Digital & Tech',
    tag: 'Rapid Growth',
    color: GREEN,
    cardBg1: 'rgba(0,98,51,0.06)',
    cardBg2: 'rgba(0,98,51,0.10)',
    desc: "Morocco's digital economy is expanding rapidly, with strong investment in broadband, AI, fintech, and a growing ecosystem of tech start-ups and outsourcing hubs.",
    program: "Morocco Digital 2030 accelerates digital transformation across government, industry, and services — creating jobs and positioning Morocco as Africa's tech hub.",
    keyNumbers: [
      { val: '100K',  lbl: 'Digital jobs targeted under Morocco Digital 2030.' },
      { val: '$2.1B', lbl: 'Digital sector FDI attracted in the last three years.' },
      { val: '3rd',   lbl: "Morocco's rank in Africa for ICT infrastructure readiness." },
    ],
    opps: [
      { name: 'Data Centre Infrastructure', desc: 'Hyperscale and colocation data centres serving the African and European markets.', amount: 'USD 250 Mn' },
      { name: 'Fintech Platform',           desc: 'Digital payment and financial inclusion platform targeting underbanked populations.', amount: 'USD 60 Mn' },
    ],
  },
  {
    slug: 'tourisme-culture',
    name: 'Tourism & Culture',
    tag: 'High Growth',
    color: GREEN,
    cardBg1: 'rgba(0,98,51,0.06)',
    cardBg2: 'rgba(0,98,51,0.10)',
    desc: "Morocco's tourism vision targets 26 million visitors by 2030, leveraging its unique cultural heritage, coastal destinations, and world-class hospitality infrastructure.",
    program: "The Tourism Development Fund channels capital into hotels, eco-tourism, entertainment infrastructure, and digital tourism to unlock Morocco's full potential.",
    keyNumbers: [
      { val: '26M',  lbl: 'International tourist arrivals targeted by 2030.' },
      { val: '10%',  lbl: 'Tourism sector target contribution to national GDP.' },
      { val: '600K', lbl: 'New direct and indirect jobs to be created by 2030.' },
    ],
    opps: [
      { name: 'Eco-Resort Development', desc: 'Premium sustainable resorts in protected coastal zones and natural reserves.', amount: 'USD 90 Mn' },
      { name: 'Heritage Trail Network', desc: 'Tech-enhanced guided experiences linking UNESCO World Heritage sites.',        amount: 'USD 35 Mn' },
    ],
  },
  {
    slug: 'industrie-manufacturing',
    name: 'Industry & Manufacturing',
    tag: 'Strategic Priority',
    color: GREEN,
    cardBg1: 'rgba(0,98,51,0.06)',
    cardBg2: 'rgba(0,98,51,0.10)',
    desc: "Morocco's industrial ecosystem — anchored by automotive and aerospace — is one of Africa's most competitive, with major OEM and Tier-1 supplier facilities.",
    program: 'The Industrial Acceleration Plan focuses on building integrated industrial ecosystems, boosting local content, and attracting global manufacturers to Morocco.',
    keyNumbers: [
      { val: '700K', lbl: 'Vehicles produced annually at Tanger Med automotive hub.' },
      { val: '140+', lbl: 'Aerospace companies operating in Morocco.' },
      { val: '23%',  lbl: 'Industry share of GDP — largest in North Africa.' },
    ],
    opps: [
      { name: 'EV Battery Assembly',  desc: 'Electric vehicle battery pack assembly serving European OEMs from Morocco.',           amount: 'USD 400 Mn' },
      { name: 'Aerospace Components', desc: 'Precision parts manufacturing for global aerospace supply chains based in Casablanca.', amount: 'USD 120 Mn' },
    ],
  },
  {
    slug: 'agriculture-agroalimentaire',
    name: 'Agriculture & Food',
    tag: 'National Priority',
    color: GREEN,
    cardBg1: 'rgba(0,98,51,0.06)',
    cardBg2: 'rgba(0,98,51,0.10)',
    desc: "Morocco is Africa's leading agricultural exporter, with fertile Atlantic coastal plains and a national strategy targeting €20B in agri-food exports by 2030.",
    program: "Generation Green 2020–2030 consolidates agricultural value chains, boosts organic farming, and promotes sustainable fisheries along Morocco's 3,500 km coastline.",
    keyNumbers: [
      { val: '€20B', lbl: 'Agri-food export target under Generation Green by 2030.' },
      { val: '15%',  lbl: "Agriculture's contribution to Morocco's GDP." },
      { val: '4M',   lbl: 'People employed across the agricultural sector.' },
    ],
    opps: [
      { name: 'Agri-Tech Hub',           desc: 'Precision farming centre integrating IoT sensors, drones, and AI crop management.', amount: 'USD 55 Mn' },
      { name: 'Aquaculture Development', desc: 'Integrated offshore aquaculture facility targeting European seafood markets.',       amount: 'USD 80 Mn' },
    ],
  },
];

const CX = 240, CY = 240, R_OUT = 228, R_IN = 92;

function truncateDesc(text, maxLen = DESC_MAX_LENGTH) {
  if (!text || text.length <= maxLen) return text || '';
  return text.slice(0, maxLen).trim() + '…';
}

function apiSectorToWheelItem(c) {
  const stats = c.stats || [];
  const keyNumbers = stats.map((s) => ({ val: s.value, lbl: s.label }));
  const rawDesc = c.description || '';
  return {
    name: c.title || c.name || 'Secteur',
    slug: c.slug || '',
    color: GREEN,
    cardBg1: 'rgba(0,98,51,0.06)',
    cardBg2: 'rgba(0,98,51,0.10)',
    tag: c.tagline || 'Secteur',
    desc: truncateDesc(rawDesc),
    keyNumbers,
    program: c.tagline || c.description ? (c.tagline || truncateDesc(c.description || '', 180)) : '',
    opps: [],
  };
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes crc-scan { from{top:-2px} to{top:calc(100% + 2px)} }
.crc-scan { animation: crc-scan 3.2s ease-in-out infinite; }

.crc-noise {
  position:absolute; inset:0; pointer-events:none; z-index:0; opacity:.025;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size:128px;
}

.crc-section {
  position:relative; width:100%; background:#ffffff; overflow:hidden;
  padding: clamp(1.5rem,2.5vw,2.5rem) 0 clamp(1rem,2vw,2rem);
}

/* ══════════════════════════════════════
   SCENE — desktop: side by side; mobile: stacked
══════════════════════════════════════ */
.crc-scene {
  width:100%;
  position:relative;
  display:flex;
  align-items:center;
  /* Desktop: fixed height for side-by-side */
  height: 62vh;
  min-height: 420px;
}

/* On mobile the scene stacks vertically, height is auto */
@media (max-width: 768px) {
  .crc-scene {
    flex-direction: column;
    height: auto;
    min-height: unset;
    align-items: stretch;
    gap: 0;
  }
}

/* ══════════════════════════════════════
   WHEEL LAYER
══════════════════════════════════════ */
.crc-wheel-layer {
  position:absolute; left:0; top:0; width:100%; height:100%;
  display:flex; align-items:center; justify-content:center;
  pointer-events:none; z-index:5;
  transition:transform 0.75s cubic-bezier(0.77,0,0.175,1);
}
.crc-wheel-layer.shifted { transform:translateX(-28%); }

/* Mobile: static block, centred, not absolute */
@media (max-width: 768px) {
  .crc-wheel-layer {
    position: relative;
    left: auto; top: auto;
    width: 100%; height: auto;
    padding: 16px 0 8px;
    transform: none !important; /* never shift on mobile */
  }
  .crc-wheel-layer.shifted {
    transform: none !important;
  }
}

.crc-wheel-wrap {
  position:relative;
  width:480px; height:480px;
  pointer-events:all; flex-shrink:0;
}

/* Scale down canvas on smaller screens */
@media (max-width: 560px) {
  .crc-wheel-wrap {
    width: 320px;
    height: 320px;
  }
  .crc-canvas {
    width: 320px !important;
    height: 320px !important;
  }
  .crc-hub {
    width: 60px !important;
    height: 60px !important;
  }
  .crc-hub-label { font-size: 8px !important; letter-spacing: 1.5px !important; }
  .crc-hub-sub   { font-size: 6px !important; }
}
@media (min-width: 561px) and (max-width: 768px) {
  .crc-wheel-wrap {
    width: 400px;
    height: 400px;
  }
  .crc-canvas {
    width: 400px !important;
    height: 400px !important;
  }
}

.crc-canvas { position:absolute; top:0; left:0; cursor:pointer; border-radius:50%; }

.crc-hub {
  position:absolute; top:50%; left:50%; transform:translate(-50%,-50%);
  width:90px; height:90px; border-radius:50%; background:#ffffff;
  border:1.5px solid rgba(0,0,0,0.10);
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  z-index:20; pointer-events:none;
  box-shadow:0 2px 20px rgba(0,0,0,0.10),inset 0 1px 0 rgba(255,255,255,0.9);
}
.crc-hub-label {
  font-family:'DM Sans',sans-serif; font-weight:700; font-size:11px;
  letter-spacing:2.5px; line-height:1; color:#006233; text-transform:uppercase;
}
.crc-hub-sub {
  font-family:'DM Sans',sans-serif; font-size:7px; letter-spacing:1.5px;
  color:#0f172a; text-transform:uppercase; margin-top:4px; opacity:0.6;
}

/* ─── BEAM SVG — hidden on mobile (panel is below wheel instead) ─── */
.crc-beam-svg {
  position:absolute; inset:0; width:100%; height:100%;
  pointer-events:none; z-index:6; opacity:0;
  transition:opacity 0.6s ease;
}
.crc-beam-svg.visible { opacity:1; }

/* Hide beam entirely on mobile */
@media (max-width: 768px) {
  .crc-beam-svg { display: none !important; }
}

/* ══════════════════════════════════════
   INFO PANEL
══════════════════════════════════════ */
/* Desktop: absolute right side, slides in */
.crc-info-panel {
  position:absolute; right:0; top:0; width:52%; height:100%;
  padding:0 clamp(16px,2.5vw,28px);
  display:flex; flex-direction:column; justify-content:center;
  z-index:3; opacity:0; transform:translateX(30px); pointer-events:none;
  transition:opacity 0.5s 0.2s, transform 0.5s 0.2s;
}
.crc-info-panel.visible { opacity:1; transform:translateX(0); pointer-events:all; }

/* Mobile: static block below wheel, full width, always shown when visible */
@media (max-width: 768px) {
  .crc-info-panel {
    position: relative;
    right: auto; top: auto;
    width: 100%;
    height: auto;
    padding: 0 clamp(1rem,4vw,1.5rem) clamp(1rem,3vw,1.5rem);
    transform: translateY(16px);
    transition: opacity 0.4s, transform 0.4s;
  }
  .crc-info-panel.visible {
    transform: translateY(0);
  }
}

.crc-panel-glass {
  width:100%; max-height:82vh; border-radius:20px;
  border:1px solid rgba(0,0,0,0.07);
  box-shadow:0 4px 32px rgba(0,0,0,0.07),inset 0 1px 0 rgba(255,255,255,0.9);
  overflow:hidden; display:flex; flex-direction:column;
  position:relative; background:#ffffff;
}

/* Mobile: remove max-height restriction */
@media (max-width: 768px) {
  .crc-panel-glass {
    max-height: none;
    border-radius: 16px;
  }
}

.crc-top-bar { height:3px; flex-shrink:0; }

.crc-p-header {
  padding:16px 22px 13px;
  border-bottom:1px solid rgba(0,0,0,0.07);
  flex-shrink:0; position:relative; overflow:hidden;
}
.crc-header-glow {
  position:absolute; right:-60px; top:-60px; width:200px; height:200px;
  border-radius:50%; filter:blur(60px); opacity:0.07; pointer-events:none;
}
.crc-p-tag {
  font-family:'DM Sans',sans-serif; font-size:9px; letter-spacing:0.30em;
  text-transform:uppercase; margin-bottom:7px;
  display:flex; align-items:center; gap:8px; font-weight:600;
}
.crc-tag-line { width:18px; height:1px; flex-shrink:0; }

.crc-p-title {
  font-family:'DM Sans',sans-serif; font-size:clamp(1.1rem,2vw,1.7rem);
  font-weight:600; font-style:normal; line-height:1.15;
  letter-spacing:-0.015em; color:#0f172a; margin-bottom:7px;
}
.crc-p-desc {
  font-family:'DM Sans',sans-serif; font-size:12.5px;
  line-height:1.78; color:#0f172a;
}

.crc-p-body {
  flex:1; overflow-y:auto; padding:14px 18px 16px;
  scrollbar-width:thin; scrollbar-color:rgba(0,0,0,0.08) transparent;
}
.crc-p-body::-webkit-scrollbar { width:3px; }
.crc-p-body::-webkit-scrollbar-thumb { background:rgba(0,0,0,0.08); border-radius:2px; }

/* Mobile: body does not need overflow scroll, shows full content */
@media (max-width: 768px) {
  .crc-p-body { overflow-y: visible; }
}

.crc-p-footer {
  border-top:1px solid rgba(0,0,0,0.07); padding:12px 18px;
  display:flex; flex-wrap:wrap; gap:8px; flex-shrink:0; background:rgba(0,0,0,0.015);
}
.crc-f-btn-link { text-decoration:none !important; }
.crc-f-btn-link:hover { filter:brightness(1.08); }

.crc-slider-block { margin-bottom:12px; }
.crc-slider-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:7px; }
.crc-slider-label {
  font-family:'DM Sans',sans-serif; font-size:9px; font-weight:700;
  letter-spacing:0.28em; text-transform:uppercase; color:#0f172a;
}
.crc-slider-nav { display:flex; align-items:center; gap:6px; }
.crc-slider-counter {
  font-family:'DM Sans',sans-serif; font-size:9px; font-weight:600;
  color:rgba(0,0,0,0.28); min-width:28px; text-align:center;
}
.crc-slider-viewport { overflow:hidden; border-radius:10px; margin-bottom:5px; }
.crc-slider-track { display:flex; transition:transform 0.38s cubic-bezier(0.77,0,0.175,1); will-change:transform; }
.crc-cards-grid {
  display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:0;
}
@media (max-width:420px) {
  .crc-cards-grid { grid-template-columns:1fr; }
}
.crc-cards-grid .crc-slide-card { min-width:0; }
.crc-grid-block .crc-slider-header { margin-bottom:10px; }
.crc-grid-block .crc-slider-header .crc-slider-nav { display:none; }
.crc-slide-card {
  width:100%; min-width:0; border-radius:10px; border:1px solid rgba(0,0,0,0.07);
  padding:10px 13px; box-sizing:border-box; display:flex; flex-direction:column; gap:3px;
}
.crc-slide-top { display:flex; align-items:center; gap:6px; }
.crc-slide-icon { width:18px; height:18px; border-radius:4px; display:flex; align-items:center; justify-content:center; font-size:9px; flex-shrink:0; }
.crc-slide-cat { font-family:'DM Sans',sans-serif; font-size:7.5px; font-weight:700; letter-spacing:0.20em; text-transform:uppercase; }
.crc-slide-title { font-family:'Cormorant Garamond',serif; font-size:19px; font-weight:600; line-height:1; letter-spacing:0.02em; }
.crc-slide-body { font-family:'DM Sans',sans-serif; font-size:10.5px; color:#0f172a; line-height:1.65; }
.crc-slide-footer { margin-top:4px; padding-top:7px; border-top:1px solid; display:flex; flex-direction:column; gap:1px; }
.crc-slide-amt-sm { font-family:'DM Sans',sans-serif; font-size:7.5px; color:#0f172a; }
.crc-slide-amt { font-family:'Cormorant Garamond',serif; font-size:16px; font-weight:600; letter-spacing:0.02em; }
.crc-slider-dots { display:flex; align-items:center; justify-content:center; gap:4px; }
.crc-dot { width:4px; height:4px; border-radius:50%; background:rgba(0,0,0,0.12); transition:background 0.2s,transform 0.2s; cursor:pointer; }
.crc-dot.active { transform:scale(1.4); }
.crc-slider-block + .crc-slider-block { padding-top:12px; border-top:1px solid rgba(0,0,0,0.07); }

.crc-arr-btn {
  width:26px; height:26px; border:1px solid rgba(0,0,0,0.10); background:rgba(0,0,0,0.02);
  border-radius:5px; color:rgba(0,0,0,0.40); font-size:12px; cursor:pointer;
  display:flex; align-items:center; justify-content:center; transition:all 0.2s;
}
.crc-arr-btn:hover { color:#0f172a; border-color:rgba(0,0,0,0.22); background:rgba(0,0,0,0.04); }

.crc-f-nav { display:flex; gap:6px; }
.crc-f-nav-btn {
  width:32px; height:32px; border:1px solid rgba(0,0,0,0.10); background:rgba(0,0,0,0.02);
  border-radius:7px; color:#0f172a; font-size:14px; cursor:pointer;
  display:flex; align-items:center; justify-content:center; transition:all 0.2s;
}
.crc-f-nav-btn:hover { color:#0f172a; background:rgba(0,0,0,0.05); }
.crc-f-btn {
  flex:1; height:44px; border-radius:10px; font-family:'DM Sans',sans-serif;
  font-size:12px; font-weight:700; letter-spacing:0.1em;
  cursor:pointer; border:none; transition:all 0.22s;
  display:flex; align-items:center; justify-content:center; gap:6px;
  padding: 0 16px;
}
.crc-f-btn-outline {
  background:transparent !important;
  border:1px solid rgba(0,98,51,0.35) !important;
  color:#006233;
}
.crc-f-btn-outline:hover { background:rgba(0,98,51,0.07) !important; border-color:rgba(0,98,51,0.6) !important; }
.crc-f-btn-fill { color:#ffffff; }
.crc-f-btn-fill:hover { filter:brightness(1.08); }

/* Mobile: stack footer buttons — full width, larger touch targets */
@media (max-width: 768px) {
  .crc-p-footer {
    flex-direction: column;
    padding: 16px;
    gap: 10px;
  }
  .crc-f-btn {
    width: 100%;
    height: 56px;
    font-size: 14px;
    font-weight: 700;
    border-radius: 14px;
    letter-spacing: 0.08em;
  }
  .crc-f-btn-outline {
    border-width: 1.5px !important;
  }
  .crc-f-nav { justify-content: flex-start; }
  .crc-footer-note { margin-top: 4px !important; font-size: 11px !important; }
}

@keyframes crc-fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
.crc-a  { animation:crc-fadeUp 0.35s ease both; }
.crc-d1 { animation-delay:0.00s; }
.crc-d2 { animation-delay:0.07s; }
.crc-d3 { animation-delay:0.12s; }
.crc-d4 { animation-delay:0.17s; }

/* Mobile: hint text for the wheel */
.crc-mobile-hint {
  display: none;
  text-align: center;
  font-family:'DM Sans',sans-serif;
  font-size: 11px;
  color: rgba(0,0,0,0.35);
  letter-spacing: 0.06em;
  padding: 6px 0 12px;
}

/* Mobile: vertical arrow connector between wheel and card */
.crc-mobile-arrow {
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 0;
  padding: 4px 0;
  opacity: 0;
  transition: opacity 0.4s 0.15s;
}
.crc-mobile-arrow.visible { opacity: 1; }
.crc-mobile-arrow-line {
  width: 2px;
  height: 28px;
  background: linear-gradient(to bottom, rgba(0,98,51,0.6), rgba(0,98,51,0.9));
  border-radius: 2px;
}
.crc-mobile-arrow-head {
  width: 0; height: 0;
  border-left: 7px solid transparent;
  border-right: 7px solid transparent;
  border-top: 10px solid rgba(0,98,51,0.85);
}

@media (max-width: 768px) {
  .crc-mobile-hint { display: block; }
  .crc-mobile-arrow { display: flex; }
}
`;

export default function CercleSection({ currentSectorSlug = null }) {
  const sectionRef    = useRef(null);
  const headerRef     = useRef(null);
  const sceneRef      = useRef(null);
  const canvasRef     = useRef(null);
  const beamSvgRef    = useRef(null);
  const wheelLayerRef = useRef(null);
  const infoPanelRef  = useRef(null);
  const panelGlassRef = useRef(null);
  const topBarRef     = useRef(null);
  const hGlowRef      = useRef(null);
  const tagLineRef    = useRef(null);
  const tagTextRef    = useRef(null);
  const pTitleRef     = useRef(null);
  const pDescRef      = useRef(null);
  const pBodyRef      = useRef(null);
  const pFooterRef    = useRef(null);
  const cardRoRef     = useRef(null);
  const mobileArrowRef = useRef(null);

  /* Track whether we're in mobile layout */
  const isMobileRef = useRef(false);
  useEffect(() => {
    const check = () => { isMobileRef.current = window.innerWidth <= 768; };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const { secteursContentRaw = [], loading: apiLoading } = useApiSectorsRegions();
  const displaySectors = useMemo(() => {
    const fromApi = (secteursContentRaw || []).map((c) => apiSectorToWheelItem(c));
    const list = fromApi;
    if (currentSectorSlug) {
      return list.filter((s) => (s.slug || '').toLowerCase() !== (currentSectorSlug || '').toLowerCase());
    }
    return list;
  }, [secteursContentRaw, currentSectorSlug]);
  const displaySectorsRef = useRef(displaySectors);
  displaySectorsRef.current = displaySectors;

  const inView = useInView(sectionRef, { once: true, margin: '-80px' });
  const hdrIn  = useInView(headerRef,  { once: true, margin: '-60px' });

  const S = useRef({ activeIdx: -1, spinAngle: 0, targetSpin: 0, isSpinning: false, panelOpen: false });

  /* Canvas scale factor: CSS size / 480 */
  const getScale = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return 1;
    return canvas.getBoundingClientRect().width / 480;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const list = displaySectorsRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 480, 480);
    if (!list.length) return;
    const { activeIdx, spinAngle } = S.current;
    const N = list.length;
    const SLICE = (2 * Math.PI) / N;

    [R_IN + 3, R_OUT - 1].forEach(r => {
      ctx.beginPath(); ctx.arc(CX, CY, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 1; ctx.stroke();
    });

    for (let i = 0; i < N; i++) {
      const a = i * SLICE - Math.PI / 2 + spinAngle - SLICE / 2;
      ctx.beginPath();
      ctx.moveTo(CX + R_IN * Math.cos(a), CY + R_IN * Math.sin(a));
      ctx.lineTo(CX + R_OUT * Math.cos(a), CY + R_OUT * Math.sin(a));
      ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = 0.5; ctx.stroke();
    }

    list.forEach((s, i) => {
      const mid    = i * SLICE - Math.PI / 2 + spinAngle;
      const startA = mid - SLICE / 2;
      const endA   = mid + SLICE / 2;
      const isAct  = i === activeIdx;
      const rOut   = isAct ? R_OUT + 12 : R_OUT;

      ctx.beginPath();
      ctx.arc(CX, CY, rOut, startA, endA);
      ctx.arc(CX, CY, R_IN + 4, endA, startA, true);
      ctx.closePath();

      if (isAct) {
        const grd = ctx.createRadialGradient(CX, CY, R_IN, CX, CY, rOut);
        grd.addColorStop(0, s.color + '18'); grd.addColorStop(1, s.color + '30');
        ctx.fillStyle = grd; ctx.fill();
        ctx.strokeStyle = s.color + 'BB'; ctx.lineWidth = 1.5; ctx.stroke();
      } else {
        ctx.fillStyle = activeIdx === -1 ? 'rgba(248,250,252,0.95)' : 'rgba(241,245,249,0.88)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.06)'; ctx.lineWidth = 0.5; ctx.stroke();
      }

      if (isAct) {
        const dx = CX + (rOut - 5) * Math.cos(mid);
        const dy = CY + (rOut - 5) * Math.sin(mid);
        ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = s.color; ctx.shadowBlur = 12; ctx.shadowColor = s.color;
        ctx.fill(); ctx.shadowBlur = 0;
      }

      /* ── Horizontal label — word-wrapped into max 2 lines ── */
      const labelR = (R_IN + 4 + rOut) / 2;
      const lx = CX + labelR * Math.cos(mid);
      const ly = CY + labelR * Math.sin(mid);

      /* Approx max width = arc chord at labelR for this slice */
      const chordHalf = labelR * Math.sin(SLICE / 2) * 0.80;
      const maxWidth  = chordHalf * 2;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const fontSize = isAct ? 11 : 10;
      const fontW    = isAct ? '700' : '500';
      ctx.font = `${fontW} ${fontSize}px 'DM Sans', sans-serif`;

      if (isAct) {
        ctx.fillStyle = s.color;
        ctx.shadowBlur = 6;
        ctx.shadowColor = s.color + '55';
      } else {
        ctx.fillStyle = '#0f172a';
      }

      /* Word-wrap into max 2 lines */
      const words = s.name.split(' ');
      const lines = [];
      let cur = '';
      for (const w of words) {
        const test = cur ? cur + ' ' + w : w;
        if (ctx.measureText(test).width <= maxWidth) {
          cur = test;
        } else {
          if (cur) lines.push(cur);
          if (lines.length >= 2) { cur = ''; break; }
          cur = w;
        }
      }
      if (cur && lines.length < 2) lines.push(cur);
      if (lines.length === 0) lines.push(s.name);

      /* Truncate last line if still too wide */
      const last = lines[lines.length - 1];
      if (ctx.measureText(last).width > maxWidth + 4) {
        let t = last;
        while (t.length > 2 && ctx.measureText(t + '…').width > maxWidth + 4) t = t.slice(0, -1);
        lines[lines.length - 1] = t + '…';
      }

      const lineH = fontSize + 3;
      const startY = lines.length === 1 ? 0 : -(lineH / 2);
      lines.forEach((ln, li) => {
        ctx.fillText(ln, 0, startY + li * lineH);
      });

      ctx.shadowBlur = 0;
      ctx.restore();
    });
  }, []);

  const updateBeam = useCallback(() => {
    /* On mobile the beam SVG is hidden — skip */
    if (isMobileRef.current) return;

    const { activeIdx, spinAngle } = S.current;
    const list = displaySectorsRef.current;
    if (activeIdx < 0 || !list.length) return;
    const N = list.length;
    const SLICE = (2 * Math.PI) / N;

    const beamSVG = beamSvgRef.current;
    const wrap    = canvasRef.current?.parentElement;
    const glass   = panelGlassRef.current;
    const scene   = sceneRef.current;
    if (!beamSVG || !wrap || !glass || !scene) return;

    const scR = scene.getBoundingClientRect();
    const wr  = wrap.getBoundingClientRect();
    const pr  = glass.getBoundingClientRect();

    const cx = (wr.left + wr.width  / 2) - scR.left;
    const cy = (wr.top  + wr.height / 2) - scR.top;
    const sc = wr.width / 480;

    const cardTop    = pr.top    - scR.top;
    const cardBottom = pr.bottom - scR.top;
    const cardLeft   = pr.left   - scR.left;
    const wheelRight = (wr.left - scR.left) + (wr.width * (CX + R_OUT + 18) / 480);

    const clipRect = beamSVG.querySelector('#crcClipRect');
    clipRect.setAttribute('x',      String(wheelRight));
    clipRect.setAttribute('y',      '0');
    clipRect.setAttribute('width',  String(Math.max(0, cardLeft - wheelRight)));
    clipRect.setAttribute('height', String(scR.height));

    const mid  = activeIdx * SLICE - Math.PI / 2 + spinAngle;
    const rOut = (R_OUT + 16) * sc;
    const a1   = mid - SLICE / 2 + 0.03;
    const a2   = mid + SLICE / 2 - 0.03;

    const e1x  = cx + rOut * Math.cos(a1);
    const e1y  = cy + rOut * Math.sin(a1);
    const e2x  = cx + rOut * Math.cos(a2);
    const e2y  = cy + rOut * Math.sin(a2);
    const tipX = cx + rOut * Math.cos(mid);
    const tipY = cy + rOut * Math.sin(mid);

    const pts = [
      `${e1x},${e1y}`, `${tipX},${tipY}`, `${e2x},${e2y}`,
      `${cardLeft},${cardBottom}`, `${cardLeft},${cardTop}`,
    ].join(' ');

    beamSVG.querySelector('#crcBeamGlow').setAttribute('points', pts);
    beamSVG.querySelector('#crcBeamFill').setAttribute('points', pts);

    const c = list[activeIdx].color;

    beamSVG.querySelector('#crcLine1').setAttribute('x1', String(e1x));
    beamSVG.querySelector('#crcLine1').setAttribute('y1', String(e1y));
    beamSVG.querySelector('#crcLine1').setAttribute('x2', String(cardLeft));
    beamSVG.querySelector('#crcLine1').setAttribute('y2', String(cardTop));
    beamSVG.querySelector('#crcLine1').setAttribute('stroke', c);

    beamSVG.querySelector('#crcLine2').setAttribute('x1', String(e2x));
    beamSVG.querySelector('#crcLine2').setAttribute('y1', String(e2y));
    beamSVG.querySelector('#crcLine2').setAttribute('x2', String(cardLeft));
    beamSVG.querySelector('#crcLine2').setAttribute('y2', String(cardBottom));
    beamSVG.querySelector('#crcLine2').setAttribute('stroke', c);

    beamSVG.querySelector('#crcBs1').setAttribute('stop-color', c);
    beamSVG.querySelector('#crcBs2').setAttribute('stop-color', c);

    beamSVG.classList.add('visible');
  }, []);

  const showPanel = useCallback((idx) => {
    const list = displaySectorsRef.current;
    if (!list.length) return;
    const s     = list[idx];
    const color = s.color;

    topBarRef.current.style.cssText     += ';transition:none!important';
    panelGlassRef.current.style.cssText += ';transition:none!important';

    topBarRef.current.style.background      = `linear-gradient(90deg,${color},${color}44,transparent)`;
    panelGlassRef.current.style.borderColor = `${color}25`;
    hGlowRef.current.style.background      = color;
    tagLineRef.current.style.background    = color;
    tagTextRef.current.style.color         = color;
    tagTextRef.current.textContent         = s.tag;
    pTitleRef.current.style.color          = DARK;
    pTitleRef.current.textContent          = s.name;
    pDescRef.current.textContent           = truncateDesc(s.desc);

    const beamSVG = beamSvgRef.current;
    if (beamSVG) {
      beamSVG.querySelector('#crcBs1')?.setAttribute('stop-color', color);
      beamSVG.querySelector('#crcBs2')?.setAttribute('stop-color', color);
      beamSVG.querySelector('#crcLine1')?.setAttribute('stroke', color);
      beamSVG.querySelector('#crcLine2')?.setAttribute('stroke', color);
    }

    const buildGrid = (id, label, cards) => `
      <div class="crc-slider-block crc-grid-block crc-a crc-d1" id="${id}Block">
        <div class="crc-slider-header">
          <span class="crc-slider-label">${label}</span>
        </div>
        <div class="crc-cards-grid" id="${id}Grid">
          ${cards.map(c => `
            <div class="crc-slide-card" style="background:${c.bg};border-color:${color}18">
              <div class="crc-slide-top">
                <span class="crc-slide-icon" style="background:${color}18;color:${color}">${c.icon}</span>
                <span class="crc-slide-cat" style="color:${color}BB">${c.cat}</span>
              </div>
              ${c.title ? `<div class="crc-slide-title" style="color:${color}">${c.title}</div>` : ''}
              <div class="crc-slide-body">${c.body}</div>
              ${c.foot ? `
                <div class="crc-slide-footer" style="border-color:${color}22">
                  <span class="crc-slide-amt-sm">Investment</span>
                  <span class="crc-slide-amt" style="color:${color}">${c.foot}</span>
                </div>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const programCard = s.program
      ? [{ cat: `${s.name}`, icon: '⚙', title: null, body: s.program, bg: s.cardBg1, foot: null }]
      : [];
    const keyStatCards = (s.keyNumbers || []).map((k) => ({
      cat: 'Chiffre clé', icon: '◈', title: k.val, body: k.lbl, bg: s.cardBg1, foot: null,
    }));
    /* 4 stats Drupal → afficher uniquement ces cartes (éviter 5 : programme + 4 chiffres). */
    const overviewCards = (s.keyNumbers && s.keyNumbers.length >= 4)
      ? keyStatCards
      : [...programCard, ...keyStatCards];
    const oppCards = (s.opps || []).map((o, i) => ({
      cat: 'Opportunity', icon: '↗', title: o.name, body: o.desc,
      bg: i === 0 ? s.cardBg1 : s.cardBg2, foot: o.amount,
    }));

    const hasOverview = overviewCards.length > 0;
    const hasOpps = oppCards.length > 0;
    pBodyRef.current.innerHTML =
      (hasOverview ? buildGrid('crcSl1', 'Aperçu du secteur', overviewCards) : '') +
      (hasOpps ? buildGrid('crcSl2', 'Opportunités', oppCards) : '');

    const sectorUrl = ROUTES.SECTEUR(s.slug || '');
    pFooterRef.current.innerHTML = `
      <div class="crc-f-nav">
        <div class="crc-f-nav-btn" id="crcFootPrev">←</div>
        <div class="crc-f-nav-btn" id="crcFootNext">→</div>
      </div>
      <a href="${ROUTES.OPPORTUNITES}" class="crc-f-btn crc-f-btn-outline crc-f-btn-link" style="text-decoration:none;color:inherit">Explore Opportunities ↗</a>
      <a href="${sectorUrl}" class="crc-f-btn crc-f-btn-fill crc-f-btn-link" style="background:${color};color:#fff;text-decoration:none">Explorer le secteur ↗</a>
      <p class="crc-footer-note" style="flex:0 0 100%;width:100%;margin:8px 0 0;font-family:'DM Sans',sans-serif;font-size:10px;color:#0f172a;display:flex;align-items:center;gap:6px;opacity:0.6;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="flex-shrink:0;opacity:0.7"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
        (Redirection au secteur)
      </p>
    `;

    infoPanelRef.current.classList.add('visible');
    if (mobileArrowRef.current) mobileArrowRef.current.classList.add('visible');
    pBodyRef.current.scrollTop = 0;

    /* On mobile, scroll the panel into view smoothly */
    if (isMobileRef.current && infoPanelRef.current) {
      setTimeout(() => {
        infoPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }

    if (cardRoRef.current) cardRoRef.current.disconnect();
    if (panelGlassRef.current) {
      cardRoRef.current = new ResizeObserver(() => {
        requestAnimationFrame(updateBeam);
      });
      cardRoRef.current.observe(panelGlassRef.current);
    }
  }, [updateBeam]);

  useEffect(() => {
    S.current.activeIdx = -1;
    S.current.panelOpen = false;
    infoPanelRef.current?.classList.remove('visible');
    if (mobileArrowRef.current) mobileArrowRef.current.classList.remove('visible');
    beamSvgRef.current?.classList.remove('visible');
    draw();
  }, [displaySectors, draw]);

  const spinTo = useCallback((idx) => {
    const list = displaySectorsRef.current;
    if (!list.length) return;
    const N = list.length;
    const SLICE = (2 * Math.PI) / N;
    const st = S.current;
    if (idx === st.activeIdx && st.panelOpen) return;
    if (st.isSpinning) return;
    const safeIdx = Math.max(0, Math.min(idx, N - 1));
    st.activeIdx = safeIdx;

    /* Desktop: active slice points RIGHT (3h = π/2).
       Mobile: active slice points DOWN (6h = π) so the card below aligns. */
    const targetAngle = isMobileRef.current ? Math.PI : Math.PI / 2;
    const newSpin = targetAngle - safeIdx * SLICE;
    let delta = newSpin - st.spinAngle;
    while (delta >  Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    st.targetSpin = st.spinAngle + delta;
    st.isSpinning = true;

    const start = st.spinAngle, end = st.targetSpin;
    const dur = 650, t0 = performance.now();

    const step = (now) => {
      const t = Math.min((now - t0) / dur, 1);
      const e = t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2;
      st.spinAngle = start + (end - start) * e;
      draw();
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        st.spinAngle = end; st.isSpinning = false; draw();
        /* Only shift wheel on desktop */
        if (!isMobileRef.current) {
          wheelLayerRef.current?.classList.add('shifted');
        }
        st.panelOpen = true;
        showPanel(safeIdx);
        if (!isMobileRef.current) {
          setTimeout(updateBeam, 820);
          setTimeout(updateBeam, 1100);
        }
      }
    };
    requestAnimationFrame(step);
  }, [draw, updateBeam, showPanel]);

  const prev = useCallback(() => {
    const N = displaySectorsRef.current.length;
    if (N === 0) return;
    spinTo((S.current.activeIdx <= 0 ? N : S.current.activeIdx) - 1);
  }, [spinTo]);
  const next = useCallback(() => {
    const N = displaySectorsRef.current.length;
    if (N === 0) return;
    spinTo((S.current.activeIdx + 1) % N);
  }, [spinTo]);

  useEffect(() => {
    draw();
    const canvas = canvasRef.current;

    const onCanvasClick = (e) => {
      const list = displaySectorsRef.current;
      if (!list.length) return;
      const N = list.length;
      const SLICE = (2 * Math.PI) / N;
      const rect = canvas.getBoundingClientRect();
      const sc   = rect.width / 480;
      const mx   = (e.clientX - rect.left) / sc - CX;
      const my   = (e.clientY - rect.top)  / sc - CY;
      const dist = Math.sqrt(mx*mx + my*my);
      if (dist < R_IN || dist > R_OUT + 20) return;
      const angle = Math.atan2(my, mx);
      for (let i = 0; i < N; i++) {
        const mid  = i * SLICE - Math.PI / 2 + S.current.spinAngle;
        let diff   = angle - mid;
        while (diff >  Math.PI) diff -= 2 * Math.PI;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        if (Math.abs(diff) < SLICE / 2) { spinTo(i); break; }
      }
    };
    const onCanvasTouch = (e) => {
      /* Single tap on canvas: treat like click */
      const touch = e.changedTouches[0];
      const list = displaySectorsRef.current;
      if (!list.length) return;
      const N = list.length;
      const SLICE = (2 * Math.PI) / N;
      const rect = canvas.getBoundingClientRect();
      const sc   = rect.width / 480;
      const mx   = (touch.clientX - rect.left) / sc - CX;
      const my   = (touch.clientY - rect.top)  / sc - CY;
      const dist = Math.sqrt(mx*mx + my*my);
      if (dist < R_IN || dist > R_OUT + 20) return;
      const angle = Math.atan2(my, mx);
      for (let i = 0; i < N; i++) {
        const mid  = i * SLICE - Math.PI / 2 + S.current.spinAngle;
        let diff   = angle - mid;
        while (diff >  Math.PI) diff -= 2 * Math.PI;
        while (diff < -Math.PI) diff += 2 * Math.PI;
        if (Math.abs(diff) < SLICE / 2) { spinTo(i); break; }
      }
    };
    const onCanvasWheel = (e) => {
      e.preventDefault();
      const N = displaySectorsRef.current.length;
      if (N === 0) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      const cur = S.current.activeIdx;
      spinTo(cur < 0 ? 0 : (cur + dir + N) % N);
    };
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next();
      if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   prev();
    };
    const onResize = () => {
      if (S.current.activeIdx >= 0 && !isMobileRef.current) setTimeout(updateBeam, 100);
    };
    let scrollTimer = null;
    const onScroll = () => {
      if (!isMobileRef.current) {
        beamSvgRef.current?.classList.remove('visible');
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => { if (S.current.activeIdx >= 0) updateBeam(); }, 120);
      }
    };
    const onPanelClick = (e) => {
      const id = e.target.id;
      if (id === 'crcFootPrev') prev();
      if (id === 'crcFootNext') next();
    };

    canvas.addEventListener('click',      onCanvasClick);
    canvas.addEventListener('touchend',   onCanvasTouch, { passive: true });
    canvas.addEventListener('wheel',      onCanvasWheel, { passive: false });
    window.addEventListener('keydown',    onKey);
    window.addEventListener('resize',     onResize);
    window.addEventListener('scroll',     onScroll, { passive: true });
    document.addEventListener('click',    onPanelClick);

    return () => {
      canvas.removeEventListener('click',      onCanvasClick);
      canvas.removeEventListener('touchend',   onCanvasTouch);
      canvas.removeEventListener('wheel',      onCanvasWheel);
      window.removeEventListener('keydown',    onKey);
      window.removeEventListener('resize',     onResize);
      window.removeEventListener('scroll',     onScroll);
      document.removeEventListener('click',    onPanelClick);
      clearTimeout(scrollTimer);
      if (cardRoRef.current) cardRoRef.current.disconnect();
    };
  }, [draw, spinTo, prev, next, updateBeam]);

  return (
    <>
      <style>{CSS}</style>

      <section ref={sectionRef} className="crc-section" id="sectors-wheel">
        <div className="crc-noise" />

        {/* ── Header ── */}
        <div
          ref={headerRef}
          style={{
            position:'relative', zIndex:10,
            maxWidth:1360, margin:'0 auto',
            padding:'0 clamp(1.25rem,5vw,3.5rem)',
            marginBottom:'clamp(0.25rem,0.5vw,0.5rem)',
            display:'flex', alignItems:'flex-end',
            justifyContent:'space-between', flexWrap:'wrap', gap:20,
          }}
        >
          <div>
            

            <motion.h2
              initial={{ opacity:0, y:22 }}
              animate={hdrIn ? { opacity:1, y:0 } : {}}
              transition={{ duration:.78, delay:.08, ease:[.16,1,.3,1] }}
              style={{
                fontFamily:"'DM Sans',sans-serif",
                fontSize:'clamp(1.4rem,3.2vw,2.5rem)',
                fontWeight:600, lineHeight:1.2, letterSpacing:'-0.02em',
                color:DARK, margin:0,
                borderBottom:`3px solid ${GREEN}`,
                paddingBottom:8, display:'inline-block',
              }}
            >
              Secteurs d'opportunités
            </motion.h2>

            <motion.div
              initial={{ scaleX:0 }}
              animate={hdrIn ? { scaleX:1 } : {}}
              transition={{ duration:.55, delay:.24, ease:[.22,1,.36,1] }}
              style={{ height:1, width:52, marginTop:18, background:`linear-gradient(to right,${GREEN},transparent)`, transformOrigin:'left' }}
            />
          </div>

          <motion.div
            initial={{ opacity:0 }}
            animate={hdrIn ? { opacity:1 } : {}}
            transition={{ duration:.4, delay:.3 }}
            style={{ display:'flex', alignItems:'center', gap:6, flexShrink:0 }}
          >
            {[
              { label:'Previous sector', Icon:ArrowLeft,  fn:prev },
              { label:'Next sector',     Icon:ArrowRight, fn:next },
            ].map(({ label, Icon, fn }) => (
              <button
                key={label} type="button" aria-label={label} onClick={fn}
                style={{
                  width:40, height:40, borderRadius:'50%',
                  border:'1px solid rgba(0,0,0,0.10)', background:'#ffffff',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  color:DARK, cursor:'pointer',
                  transition:'background .2s, border-color .2s, transform .15s',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background   = 'rgba(0,0,0,.06)';
                  e.currentTarget.style.borderColor  = 'rgba(0,0,0,.20)';
                  e.currentTarget.style.transform    = 'scale(1.08)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background   = '#ffffff';
                  e.currentTarget.style.borderColor  = 'rgba(0,0,0,0.10)';
                  e.currentTarget.style.transform    = 'scale(1)';
                }}
              >
                <Icon size={18} strokeWidth={2} />
              </button>
            ))}
          </motion.div>
        </div>

        {/* Mobile tap hint */}
        <p className="crc-mobile-hint">Appuyez sur un secteur pour explorer</p>

        {/* ── Scene: wheel + beam + panel ── */}
        <div className="crc-scene" ref={sceneRef}>

          {/* BEAM SVG (desktop only via CSS) */}
          <svg ref={beamSvgRef} className="crc-beam-svg" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="crcBeamGrad" x1="0%" y1="50%" x2="100%" y2="50%" gradientUnits="objectBoundingBox">
                <stop id="crcBs1" offset="0%"   stopColor={GREEN} stopOpacity="0.8" />
                <stop id="crcBs2" offset="100%" stopColor={GREEN} stopOpacity="0.05" />
              </linearGradient>
              <filter id="crcBf" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="20" />
              </filter>
              <clipPath id="crcGapClip">
                <rect id="crcClipRect" x="0" y="0" width="0" height="0" />
              </clipPath>
            </defs>
            <g clipPath="url(#crcGapClip)">
              <polygon id="crcBeamGlow" fill="url(#crcBeamGrad)" filter="url(#crcBf)" opacity="1.0" />
              <polygon id="crcBeamFill" fill="url(#crcBeamGrad)" opacity="0.35" />
              <line id="crcLine1" stroke={GREEN} strokeWidth="1.5" opacity="0.55" />
              <line id="crcLine2" stroke={GREEN} strokeWidth="1.5" opacity="0.55" />
            </g>
          </svg>

          {/* WHEEL */}
          <div className="crc-wheel-layer" ref={wheelLayerRef}>
            <div className="crc-wheel-wrap">
              <canvas ref={canvasRef} className="crc-canvas" width={480} height={480} />
              <div className="crc-hub">
                <span className="crc-hub-label">SECTEUR</span>
                <span className="crc-hub-sub">Explorer</span>
              </div>
            </div>
          </div>

          {/* INFO PANEL */}
          <div className="crc-mobile-arrow" ref={mobileArrowRef}>
            <div className="crc-mobile-arrow-line" />
            <div className="crc-mobile-arrow-head" />
          </div>

          <div className="crc-info-panel" ref={infoPanelRef}>
            <div className="crc-panel-glass" ref={panelGlassRef}>
              <div className="crc-top-bar" ref={topBarRef} />

              <div className="crc-p-header">
                <div className="crc-header-glow" ref={hGlowRef} />
                <div className="crc-p-tag">
                  <div className="crc-tag-line" ref={tagLineRef} />
                  <span ref={tagTextRef} />
                </div>
                <div className="crc-p-title" ref={pTitleRef} />
                <div className="crc-p-desc"  ref={pDescRef} />
              </div>

              <div className="crc-p-body" ref={pBodyRef}>
                <div style={{
                  display:'flex', flexDirection:'column',
                  alignItems:'center', justifyContent:'center',
                  height:220, gap:12,
                }}>
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="rgba(0,98,51,0.25)" strokeWidth="1.5">
                    <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
                  </svg>
                  <p style={{
                    fontFamily:"'DM Sans',sans-serif",
                    fontSize:12, color:'#0f172a',
                    letterSpacing:'0.08em', textAlign:'center',
                  }}>
                    Cliquez sur un secteur pour explorer
                  </p>
                </div>
              </div>

              <div className="crc-p-footer" ref={pFooterRef} />
            </div>
          </div>

        </div>
      </section>
    </>
  );
}