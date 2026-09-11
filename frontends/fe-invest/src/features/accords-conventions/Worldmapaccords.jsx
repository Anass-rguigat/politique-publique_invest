/**
 * WorldMapAccords.jsx
 * ══════════════════════════════════════════════════════════════════
 * Carte SVG monde — d3-geo + topojson-client
 * Design system : light theme, DM Sans — matche SimulateurTpmePage
 */

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';
import { motion, AnimatePresence } from 'framer-motion';
import { ACCORDS_ORPHAN_PAYS_ID } from './accordsPayload';

/* ── Couleurs — identiques SimulateurTpmePage ───────────────────── */
const GREEN       = '#006233';
const GREEN_L     = '#00a050';
const GREEN_M     = '#008844';
const AMBER       = '#f59e0b';   // Maroc
const SEL_COLOR   = '#dc2626';   // Pays sélectionné

const FILL = {
  hasAccord : '#006233',   // vert Maroc — pays avec accord
  noAccord  : '#c8d8e8',   // bleu-ardoise clair — pays sans accord (contraste net sur fond clair)
  morocco   : '#f59e0b',   // amber — Maroc lui-même
  selected  : '#dc2626',   // rouge vif — pays sélectionné
};
const FILL_HOVER = {
  hasAccord : '#00a050',
  noAccord  : '#a8c0d8',
  morocco   : '#fbbf24',
  selected  : '#ef4444',
};
const STROKE = {
  default  : '#ffffff',             // séparation blanche nette entre pays
  hover    : 'rgba(0,98,51,0.8)',
  selected : 'rgba(220,38,38,0.95)',
  morocco  : 'rgba(245,158,11,0.9)',
};

const MOROCCO_FEATURE_IDS = [504, 732];
const MOROCCO_ISO2_ALIASES = new Set(['MA', 'EH']);
const MOROCCO_ISO3_ALIASES = new Set(['MAR', 'ESH']);
const MOROCCO_NAME_ALIASES = new Set(['MOROCCO', 'WESTERN SAHARA', 'SAHARA OCCIDENTAL']);

function normalizeN3(v) {
  const n = parseInt(String(v ?? '').trim(), 10);
  return isNaN(n) ? null : n;
}

function normalizeS(v) {
  return String(v || '').trim().toUpperCase();
}

/* ── Flag ──────────────────────────────────────────────────────── */
function FlagImg({ iso2, name = '', size = 16 }) {
  const [err, setErr] = useState(false);
  const code = iso2?.toLowerCase();
  if (!code || err) return null;
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      alt={name}
      style={{ width: size * 1.5, height: size, objectFit: 'cover', borderRadius: 2, display: 'block', flexShrink: 0 }}
      onError={() => setErr(true)}
    />
  );
}

/* ── Zoom controls — style light ───────────────────────────────── */
function ZoomControls({ onIn, onOut, onReset }) {
  const base = {
    width: 32, height: 32, borderRadius: 8,
    border: '1px solid rgba(15,23,42,0.14)',
    background: 'rgba(255,255,255,0.96)',
    color: '#0f172a',
    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 18, fontWeight: 700, transition: 'all 0.18s',
    backdropFilter: 'blur(8px)', fontFamily: 'sans-serif', lineHeight: 1,
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  };
  const over = e => { e.currentTarget.style.borderColor = 'rgba(0,98,51,0.4)'; e.currentTarget.style.color = GREEN; e.currentTarget.style.background = 'rgba(0,98,51,0.06)'; };
  const out  = e => { e.currentTarget.style.borderColor = 'rgba(15,23,42,0.14)'; e.currentTarget.style.color = 'rgba(15,23,42,0.45)'; e.currentTarget.style.background = 'rgba(255,255,255,0.96)'; };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {[{ l: '+', fn: onIn }, { l: '−', fn: onOut }, { l: '↺', fn: onReset, sz: 14 }].map(({ l, fn, sz }) => (
        <button key={l} type="button" style={{ ...base, fontSize: sz || 18 }} onMouseEnter={over} onMouseLeave={out} onClick={fn}>{l}</button>
      ))}
    </div>
  );
}

/* ── Legend ────────────────────────────────────────────────────── */
function MapLegend() {
  const items = [
    { color: '#f59e0b',       label: 'Maroc',                       border: 'none' },
    { color: FILL.hasAccord,  label: 'Accord(s) avec le Maroc',     border: 'none' },
    { color: FILL.noAccord,   label: 'Aucun accord',                border: '1px solid rgba(100,140,180,0.4)' },
    { color: '#dc2626',       label: 'Pays sélectionné',            border: 'none' },
  ];
  return (
    <div style={{
      position: 'absolute', bottom: 14, left: 14, zIndex: 20,
      padding: '10px 14px', borderRadius: 10,
      background: 'rgba(255,255,255,0.96)',
      border: '1px solid rgba(15,23,42,0.10)',
      backdropFilter: 'blur(16px)',
      boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      {items.map(it => (
        <div key={it.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 10, height: 10, borderRadius: '50%', flexShrink: 0, background: it.color, border: it.border, boxShadow: it.color !== FILL.noAccord ? `0 0 0 3px ${it.color}28` : 'none' }} />
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 500, color: '#0f172a', letterSpacing: '0.03em' }}>{it.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL
══════════════════════════════════════════════════════════════════ */
function countPaysPartenairesFallback(countries) {
  return countries.filter((c) => {
    const acc = c?.accords || [];
    if (acc.length === 0) return false;
    return String(c?.id || '') !== ACCORDS_ORPHAN_PAYS_ID;
  }).length;
}

export default function WorldMapAccords({ countries = [], summaryMeta = null, selectedCountry, onCountrySelect }) {
  const wrapRef = useRef(null);
  const svgRef  = useRef(null);

  const [geoFeatures, setGeoFeatures] = useState([]);
  const [mapReady,    setMapReady]    = useState(false);
  const [mapError,    setMapError]    = useState(false);
  const [size,        setSize]        = useState({ w: 900, h: 460 });
  const [xform,       setXform]       = useState({ x: 0, y: 0, k: 1 });
  const [hovered,     setHovered]     = useState(null);
  const [tooltip,     setTooltip]     = useState({ vis: false, x: 0, y: 0, name: '', count: 0, iso2: '' });
  const drag = useRef({ active: false, sx: 0, sy: 0, ox: 0, oy: 0, moved: false });

  const countryMaps = useMemo(() => {
    const byN3Num = new Map();
    const byIso2 = new Map();
    const byIso3 = new Map();
    countries.forEach((c) => {
      const n = normalizeN3(c.iso_n3);
      const iso2 = normalizeS(c.iso2);
      const iso3 = normalizeS(c.iso_n3);
      if (n !== null) byN3Num.set(n, c);
      if (iso2) byIso2.set(iso2, c);
      if (iso3 && !/^\d+$/.test(iso3)) byIso3.set(iso3, c);
    });
    return { byN3Num, byIso2, byIso3 };
  }, [countries]);

  const selectedN3 = useMemo(() => selectedCountry ? normalizeN3(selectedCountry.iso_n3) : null, [selectedCountry]);
  const selectedIso2 = useMemo(() => normalizeS(selectedCountry?.iso2), [selectedCountry]);
  const selectedIso3 = useMemo(() => normalizeS(selectedCountry?.iso_n3), [selectedCountry]);

  /* Taille conteneur */
  const updateSize = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const w = Math.max(100, rect.width || el.offsetWidth || 900);
    const h = Math.max(200, rect.height || Math.round(w * 0.52));
    setSize({ w, h });
  }, []);

  useEffect(() => {
    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (wrapRef.current) ro.observe(wrapRef.current);
    window.addEventListener('resize', updateSize);
    return () => { ro.disconnect(); window.removeEventListener('resize', updateSize); };
  }, [updateSize]);

  /* Chargement TopoJSON */
  useEffect(() => {
    const URLS = [
      'https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson',
      'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json',
      'https://unpkg.com/world-atlas@2/countries-110m.json',
    ];
    let cancelled = false;
    async function load() {
      for (const url of URLS) {
        try {
          const r = await fetch(url);
          if (!r.ok) continue;
          const topo = await r.json();
          if (cancelled) return;
          if (topo?.type === 'FeatureCollection' && Array.isArray(topo.features)) {
            setGeoFeatures(topo.features);
            setMapReady(true);
            return;
          }
          setGeoFeatures(topojson.feature(topo, topo.objects.countries).features);
          setMapReady(true);
          return;
        } catch (_) {}
      }
      if (!cancelled) setMapError(true);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  /* Projection */
  const pathFn = useMemo(() => {
    const proj = geoNaturalEarth1().scale(size.w / 6.28).translate([size.w / 2, size.h / 2]);
    return geoPath().projection(proj);
  }, [size.w, size.h]);

  const getCountryByFeature = useCallback((feature) => {
    const props = feature?.properties || {};
    const fid = feature?.id;
    const n = normalizeN3(fid);
    const iso2 = normalizeS(props.iso_a2 || props.ISO_A2 || props.iso2 || props.ISO2);
    const iso3 = normalizeS(props.iso_a3 || props.ISO_A3 || fid);
    if (iso2 && countryMaps.byIso2.has(iso2)) return countryMaps.byIso2.get(iso2);
    if (iso3 && countryMaps.byIso3.has(iso3)) return countryMaps.byIso3.get(iso3);
    if (n !== null && countryMaps.byN3Num.has(n)) return countryMaps.byN3Num.get(n);
    return null;
  }, [countryMaps]);

  const isMorocco = useCallback((feature) => {
    const props = feature?.properties || {};
    const fid = feature?.id;
    const n = normalizeN3(fid);
    const iso2 = normalizeS(props.iso_a2 || props.ISO_A2 || props.iso2 || props.ISO2);
    const iso3 = normalizeS(props.iso_a3 || props.ISO_A3 || fid);
    const name = normalizeS(props.name || props.NAME || props.admin || props.ADMIN);
    return MOROCCO_ISO2_ALIASES.has(iso2)
      || MOROCCO_ISO3_ALIASES.has(iso3)
      || MOROCCO_NAME_ALIASES.has(name)
      || (n !== null && MOROCCO_FEATURE_IDS.includes(n));
  }, []);

  const isSelected = useCallback((feature) => {
    if (!selectedCountry) return false;
    const props = feature?.properties || {};
    const fid = feature?.id;
    const n = normalizeN3(fid);
    const iso2 = normalizeS(props.iso_a2 || props.ISO_A2 || props.iso2 || props.ISO2);
    const iso3 = normalizeS(props.iso_a3 || props.ISO_A3 || fid);
    if (selectedIso2 && iso2 === selectedIso2) return true;
    if (selectedIso3 && iso3 === selectedIso3) return true;
    return selectedN3 !== null && n === selectedN3;
  }, [selectedCountry, selectedIso2, selectedIso3, selectedN3]);

  const getFillColor = useCallback((feature, isHov) => {
    if (isMorocco(feature)) return isHov ? FILL_HOVER.morocco : FILL.morocco;
    if (isSelected(feature)) return isHov ? FILL_HOVER.selected : FILL.selected;
    if (getCountryByFeature(feature)) return isHov ? FILL_HOVER.hasAccord : FILL.hasAccord;
    return isHov ? FILL_HOVER.noAccord : FILL.noAccord;
  }, [getCountryByFeature, isMorocco, isSelected]);

  /* Wheel */
  const onWheel = useCallback(e => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.18 : 0.85;
    setXform(t => {
      const nk  = Math.max(0.6, Math.min(10, t.k * factor));
      const rect = svgRef.current?.getBoundingClientRect();
      const cx  = rect ? e.clientX - rect.left : size.w / 2;
      const cy  = rect ? e.clientY - rect.top  : size.h / 2;
      const s   = nk / t.k;
      return { k: nk, x: cx - s * (cx - t.x), y: cy - s * (cy - t.y) };
    });
  }, [size]);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [onWheel]);

  /* Pan */
  const onMouseDown = useCallback(e => {
    if (e.button !== 0) return;
    drag.current = { active: true, sx: e.clientX, sy: e.clientY, ox: xform.x, oy: xform.y, moved: false };
    if (svgRef.current) svgRef.current.style.cursor = 'grabbing';
  }, [xform]);

  const onMouseMove = useCallback(e => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.sx, dy = e.clientY - drag.current.sy;
    if (Math.hypot(dx, dy) > 3) drag.current.moved = true;
    setXform(t => ({ ...t, x: drag.current.ox + dx, y: drag.current.oy + dy }));
    if (tooltip.vis) setTooltip(tt => ({ ...tt, x: e.clientX, y: e.clientY }));
  }, [tooltip.vis]);

  const onMouseUp = useCallback(() => {
    drag.current.active = false;
    if (svgRef.current) svgRef.current.style.cursor = 'grab';
  }, []);

  /* Events */
  const handleEnter = useCallback((e, feature) => {
    if (isMorocco(feature)) return;
    const c = getCountryByFeature(feature);
    if (!c) return;
    setHovered(feature?.id);
    setTooltip({ vis: true, x: e.clientX, y: e.clientY, name: c.name, count: c.accords?.length || 0, iso2: c.iso2 || '' });
  }, [getCountryByFeature, isMorocco]);

  const handleLeave   = useCallback(() => { setHovered(null); setTooltip(t => ({ ...t, vis: false })); }, []);
  const handleMove    = useCallback(e => { setTooltip(t => t.vis ? { ...t, x: e.clientX, y: e.clientY } : t); }, []);
  const handleClick   = useCallback(feature => {
    if (drag.current.moved || isMorocco(feature)) return;
    const c = getCountryByFeature(feature);
    if (c) onCountrySelect(c);
  }, [getCountryByFeature, isMorocco, onCountrySelect]);

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'relative', width: '100%',
        height: 'clamp(320px,52vw,520px)', minHeight: 320,
        borderRadius: 16, overflow: 'hidden',
        background: 'linear-gradient(160deg,#eef5ff 0%,#e4eef8 60%,#eef5ff 100%)',
        border: '1px solid rgba(15,23,42,0.10)',
        boxShadow: '0 8px 40px rgba(0,0,0,0.06)',
        userSelect: 'none',
      }}
    >
      {/* Grille de fond douce */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}>
        <defs>
          <pattern id="wm-dot-l" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.7" fill="rgba(255,255,255,0.18)" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#wm-dot-l)" />
      </svg>

      {/* Erreur */}
      {mapError && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, zIndex: 10 }}>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#0f172a' }}>Impossible de charger la carte.</p>
          <button type="button" onClick={() => { setMapError(false); setMapReady(false); }}
            style={{ padding: '7px 18px', borderRadius: 8, border: `1px solid rgba(0,98,51,0.3)`, background: 'transparent', color: GREEN, cursor: 'pointer', fontFamily: "'DM Sans',sans-serif", fontSize: 12 }}>
            Réessayer
          </button>
        </div>
      )}

      {/* Chargement */}
      {!mapReady && !mapError && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 14, zIndex: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: '50%', border: `2.5px solid rgba(0,98,51,0.15)`, borderTopColor: GREEN, animation: 'wml-spin 0.8s linear infinite' }} />
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#0f172a', margin: 0 }}>Chargement de la carte…</p>
          <style>{`@keyframes wml-spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Carte SVG */}
      {mapReady && (
        <svg
          ref={svgRef}
          width="100%" height="100%"
          viewBox={`0 0 ${size.w} ${size.h}`}
          preserveAspectRatio="xMidYMid meet"
          style={{ display: 'block', cursor: 'grab', touchAction: 'none', position: 'absolute', inset: 0, zIndex: 1 }}
          onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp}
          onMouseLeave={() => { handleLeave(); onMouseUp(); }}
        >
          <defs>
            <radialGradient id="wml-vignette" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="100%" stopColor="rgba(232,243,237,0.3)" />
            </radialGradient>
            <filter id="wml-glow-sel" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="wml-glow-morocco" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* Fond océan bleu-clair contrasté */}
          <rect width={size.w} height={size.h} fill="#a8c8e8" />

          <g transform={`translate(${xform.x},${xform.y}) scale(${xform.k})`}>
            {geoFeatures.map((f, i) => {
              const isMar     = isMorocco(f);
              const isSel     = isSelected(f);
              const isHov     = hovered === f.id;
              const hasAccord = !!getCountryByFeature(f);
              const d         = pathFn(f);
              if (!d) return null;

              const sw          = (isMar ? 1.2 : isSel ? 1.2 : isHov ? 0.8 : 0.3) / xform.k;
              const strokeColor = isMar ? STROKE.morocco : isSel ? STROKE.selected : isHov ? STROKE.hover : STROKE.default;
              const filterAttr  = isMar ? 'url(#wml-glow-morocco)' : isSel ? 'url(#wml-glow-sel)' : undefined;

              return (
                <path
                  key={f.id ?? i} d={d}
                  fill={getFillColor(f, isHov)}
                  stroke={strokeColor} strokeWidth={sw}
                  filter={filterAttr}
                  style={{ cursor: hasAccord && !isMar ? 'pointer' : 'default', transition: 'fill 0.18s ease' }}
                  onMouseEnter={e => handleEnter(e, f)}
                  onMouseLeave={handleLeave}
                  onMouseMove={handleMove}
                  onClick={() => handleClick(f)}
                />
              );
            })}
          </g>

          <rect width={size.w} height={size.h} fill="url(#wml-vignette)" style={{ pointerEvents: 'none' }} />
        </svg>
      )}

      {/* Zoom */}
      <div style={{ position: 'absolute', top: 14, right: 14, zIndex: 20 }}>
        <ZoomControls
          onIn={() => setXform(t => ({ ...t, k: Math.min(t.k * 1.4, 10) }))}
          onOut={() => setXform(t => ({ ...t, k: Math.max(t.k / 1.4, 0.6) }))}
          onReset={() => setXform({ x: 0, y: 0, k: 1 })}
        />
      </div>

      {/* Légende */}
      <MapLegend />

      {/* Badge info */}
      <div style={{
        position: 'absolute', top: 14, left: 14, zIndex: 20,
        padding: '7px 13px', borderRadius: 9,
        background: 'rgba(255,255,255,0.96)',
        border: '1px solid rgba(15,23,42,0.10)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 1px 6px rgba(0,0,0,0.07)',
      }}>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '0.26em', textTransform: 'uppercase', color: '#0f172a', margin: 0 }}>
          Cliquer pour explorer
        </p>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: GREEN, fontWeight: 600, margin: '3px 0 0' }}>
          {(summaryMeta?.paysWithAccordsCount != null
            ? Number(summaryMeta.paysWithAccordsCount).toLocaleString('fr-FR')
            : countPaysPartenairesFallback(countries).toLocaleString('fr-FR'))}{' '}
          pays partenaires
        </p>
        {summaryMeta?.uniqueAccordsCount != null && (
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, color: '#475569', fontWeight: 600, margin: '4px 0 0' }}>
            {Number(summaryMeta.uniqueAccordsCount).toLocaleString('fr-FR')} conventions 
          </p>
        )}
      </div>

      {/* Tooltip */}
      <AnimatePresence>
        {tooltip.vis && (
          <motion.div
            key="wml-tip"
            initial={{ opacity: 0, scale: 0.9, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.1 }}
            style={{
              position: 'fixed', left: tooltip.x + 18, top: tooltip.y - 16,
              pointerEvents: 'none', zIndex: 9999,
              background: 'rgba(255,255,255,0.98)',
              border: '1px solid rgba(0,98,51,0.20)',
              borderRadius: 11, padding: '10px 14px',
              backdropFilter: 'blur(16px)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
              minWidth: 150,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
              <FlagImg iso2={tooltip.iso2} name={tooltip.name} size={14} />
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{tooltip.name}</span>
            </div>
            <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, color: GREEN, fontWeight: 600 }}>
              {tooltip.count} accord{tooltip.count > 1 ? 's' : ''}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}