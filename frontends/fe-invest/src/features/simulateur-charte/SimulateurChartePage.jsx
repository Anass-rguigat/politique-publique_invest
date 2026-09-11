import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence, useInView, useScroll, useTransform } from "framer-motion";
import MoroccoMapReal from "../../components/common/MoroccoMapReal";

import { get, post } from "../../api/client";
import { CHARTE_DATA, CHARTE_CALCULATE } from "../../api/endpoints";
import { downloadChartePdf } from "../../utils/pdfSimulationReport";
import { resolveRegionFromMapSlug } from "../../utils/simulateurRegionFromMapSlug";
import HeroSection from './components/HeroSection';

/* ══════════════════════════════════════════════════════
   DESIGN TOKENS — updated to match home/opportunities pages
   WHITE bg, DARK text, GREEN accent (was: dark bg, white text)
══════════════════════════════════════════════════════ */
const GREEN = '#006233';
const GREEN_L = '#00a050';
const GREEN_MID = '#008844';
const BG = '#ffffff';        /* was #050c16 */
const BG2 = '#f8faf9';        /* was #060e1a */

const CAT_META = {
  A: { rate: 10, label: 'Catégorie A', color: GREEN, stroke: 'rgba(0,98,51,0.9)', fill: 'rgba(0,98,51,0.22)', glow: 'rgba(0,98,51,0.5)' },
  B: { rate: 15, label: 'Catégorie B', color: '#60a5fa', stroke: 'rgba(96,165,250,0.85)', fill: 'rgba(96,165,250,0.18)', glow: 'rgba(96,165,250,0.45)' },
  HORS: { rate: 0, label: 'Hors catégorie', color: '#006233', stroke: 'rgba(15,23,42,0.2)', fill: 'rgba(15,23,42,0.05)', glow: 'rgba(15,23,42,0.12)' },
};

const CRITERES_DD = [
  'Consommation des énergies renouvelables',
  'Dispositifs d\'efficacité énergétique',
  'Dispositif de traitement des déchets',
  'Programmes sociaux (RSE)',
];

/* ══════════════════════════════════════════════════════
   GLOBAL CSS — same structure, only colors swapped to light theme
══════════════════════════════════════════════════════ */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400;1,9..40,500;1,9..40,600&display=swap');
*,*::before,*::after { box-sizing:border-box; }

/* ── Shimmer gold text ── */
@keyframes _shimmer { from{background-position:0% 50%} to{background-position:300% 50%} }
.gold-text {
  background:linear-gradient(110deg,#004d20 0%,#006233 18%,#00b859 36%,#008844 50%,#006233 68%,#00a050 82%,#004d20 100%);
  background-size:300% auto;
  -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text;
  animation:_shimmer 9s linear infinite;
}

/* ── Scan / sweep line ── */
@keyframes _scan { from{top:-2px} to{top:calc(100%+2px)} }
.scan-line { animation:_scan 3.2s ease-in-out infinite; }

/* ── Pulse dot ── */
@keyframes _pulse { 0%,100%{box-shadow:0 0 0 0 rgba(0,98,51,0)} 50%{box-shadow:0 0 0 8px rgba(0,98,51,0)} }
.pulse-dot { animation:_pulse 2.8s ease-out infinite; }

/* ── Spin ── */
@keyframes _spin { to{transform:rotate(360deg)} }
.spin { animation:_spin 0.75s linear infinite; }

/* ── Sweep ── */
@keyframes _sweep { 0%{top:-100%} 100%{top:200%} }
.sweep { animation:_sweep 2.2s linear infinite; }

/* ── Noise texture ── */
.noise {
  position:absolute; inset:0; pointer-events:none; z-index:0; opacity:0.028;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size:128px;
}

/* ── Inputs ── */
.inp {
  width:100%;
  background:#ffffff;
  border:1px solid rgba(15,23,42,0.15);
  border-radius:10px;
  color:#0f172a;
  font-family:'DM Sans',sans-serif; font-size:13.5px; padding:11px 14px;
  outline:none; appearance:none; -webkit-appearance:none;
  transition:border-color 0.25s, box-shadow 0.25s, background 0.25s;
}
.inp:focus { border-color:rgba(0,98,51,0.55); box-shadow:0 0 0 4px rgba(0,98,51,0.07); background:#ffffff; }
.inp::placeholder { color:gray; }
.inp:disabled { opacity:0.25; cursor:not-allowed; }
.simulateur-charte-page input[type="number"]::-webkit-outer-spin-button,
.simulateur-charte-page input[type="number"]::-webkit-inner-spin-button { -webkit-appearance:none!important; appearance:none!important; margin:0; opacity:0; pointer-events:none; height:0; width:0; }
.simulateur-charte-page input[type="number"] { -moz-appearance:textfield!important; }
.inp.sel {
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23006233' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat:no-repeat; background-position:right 13px center; padding-right:38px; cursor:pointer;
}
.inp.sel option, .inp.sel optgroup { background:#ffffff; color:#0f172a; }

/* ── Glass cards ── */
.card {
  background:#ffffff;
  border:1px solid rgba(15,23,42,0.10);
  border-radius:20px; position:relative; overflow:hidden;
  transition:border-color 0.3s, box-shadow 0.3s;
}
.card:hover:not(.card-locked) { border-color:rgba(0,98,51,0.20); box-shadow:0 10px 50px rgba(0,0,0,0.07); }
.card-locked { opacity:0.3; pointer-events:none; filter:saturate(0.1) brightness(0.7); }

/* ── Accent bars ── */
.accent-bar { position:absolute; left:0; top:0; bottom:0; width:2px; background:linear-gradient(to bottom,transparent,rgba(0,98,51,0.6),transparent); z-index:2; }

/* ── Field labels ── */
.flabel { display:block; font-family:'DM Sans',sans-serif; font-size:9.5px; font-weight:700; letter-spacing:0.3em; text-transform:uppercase; color:#006233; margin-bottom:7px; }

/* ── Checkboxes ── */
.chk { display:flex; align-items:flex-start; gap:11px; padding:11px 14px; border-radius:11px; border:1px solid rgba(15,23,42,0.10); background:#ffffff; cursor:pointer; user-select:none; font-family:'DM Sans',sans-serif; font-size:12.5px; color:#0f172a; line-height:1.6; transition:all 0.2s cubic-bezier(0.22,1,0.36,1); }
.chk:hover { background:rgba(0,98,51,0.05); border-color:rgba(0,98,51,0.22); color:#0f172a; transform:translateY(-1px); }
.chk.on { background:rgba(0,98,51,0.06); border-color:rgba(0,98,51,0.28); color:#0f172a; }

/* ── Multiselect ── */
.mbox { background:#ffffff; border:1px solid rgba(15,23,42,0.10); border-radius:12px; overflow-y:auto; max-height:192px; padding:4px; }
.mbox::-webkit-scrollbar { width:3px; }
.mbox::-webkit-scrollbar-thumb { background:rgba(0,98,51,0.22); border-radius:2px; }
.mitem { display:flex; align-items:center; gap:10px; padding:9px 12px; border-radius:8px; cursor:pointer; font-family:'DM Sans',sans-serif; font-size:12.5px; color:#0f172a; transition:background 0.15s, color 0.15s; user-select:none; }
.mitem:hover { background:rgba(0,98,51,0.06); color:#0f172a; }
.mitem.on { background:rgba(0,98,51,0.08); color:#0f172a; font-weight:600; }

/* ── Hints / banners ── */
.hint { font-family:'DM Sans',sans-serif; font-size:10.5px; color:#006233; margin-top:5px; min-height:16px; line-height:1.55; }
.hint-ok   { color:rgba(0,98,51,0.80); }
.hint-warn { color:#dc2626; }
.hint-info { color:rgba(0,98,51,0.65); }
.banner { display:flex; align-items:flex-start; gap:12px; padding:13px 18px; border-radius:12px; border:1px solid; font-family:'DM Sans',sans-serif; font-size:13px; font-weight:500; line-height:1.7; }
.banner-ok   { background:rgba(0,98,51,0.05);   color:rgba(0,98,51,0.85);   border-color:rgba(0,98,51,0.20);   }
.banner-bad  { background:rgba(220,38,38,0.05);   color:#dc2626; border-color:rgba(220,38,38,0.22);  }
.banner-gold { background:rgba(0,98,51,0.05);   color:rgba(0,98,51,0.80);   border-color:rgba(0,98,51,0.18);   }

/* ── Buttons ── */
.btn-gold { flex:1; padding:15px 24px; background:linear-gradient(135deg,#008844 0%,#004d20 50%,#006233 100%); color:#ffffff; border:none; border-radius:12px; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:800; letter-spacing:0.04em; cursor:pointer; box-shadow:0 4px 30px rgba(0,98,51,0.22); transition:all 0.25s cubic-bezier(0.22,1,0.36,1); }
.btn-gold:hover:not(:disabled) { transform:translateY(-2px); box-shadow:0 8px 48px rgba(0,98,51,0.38); }
.btn-gold:disabled { opacity:0.25; cursor:not-allowed; transform:none; box-shadow:none; }
.btn-ghost { padding:15px 24px; background:transparent; border:1px solid rgba(15,23,42,0.15); color:#0f172a; border-radius:12px; font-family:'DM Sans',sans-serif; font-size:14px; font-weight:600; cursor:pointer; transition:all 0.2s; }
.btn-ghost:hover { border-color:rgba(220,38,38,0.35); color:#dc2626; background:rgba(220,38,38,0.05); }

/* ── Breakdown rows ── */
.brow { display:flex; align-items:center; padding:10px 8px; border-radius:8px; border-bottom:1px solid rgba(15,23,42,0.06); transition:background 0.15s; }
.brow:last-child { border-bottom:none; }
.brow:hover { background:rgba(0,98,51,0.04); }

/* ── Skeleton ── */
@keyframes _sk { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
.sk { background:linear-gradient(90deg,rgba(15,23,42,0.05) 25%,rgba(15,23,42,0.09) 50%,rgba(15,23,42,0.05) 75%); background-size:200% 100%; animation:_sk 1.5s infinite; border-radius:8px; }

/* ── Scrollbar ── */
::-webkit-scrollbar { width:4px; }
::-webkit-scrollbar-thumb { background:rgba(0,98,51,0.2); border-radius:2px; }

/* ── Responsive ── */
@media(max-width:1200px) { .grid-main{grid-template-columns:300px 1fr!important} .col-right{display:none!important} }
@media(max-width:900px)  { .grid-main{grid-template-columns:1fr!important} .col-left{order:-1} .sticky-col{position:static!important} }
@media(max-width:580px)  { .row-2{grid-template-columns:1fr!important} }

.simulateur-charte-page .sim-map { max-width:100%; width:100%; }
.simulateur-charte-page .sim-map svg { max-width:100%!important; height:auto!important; max-height:280px!important; }
`;

function injectCSS(id, css) {
  if (document.getElementById(id)) return;
  const s = document.createElement('style');
  s.id = id; s.textContent = css;
  document.head.appendChild(s);
}

/* ══════════════════════════════════════════════════════
   DATA HOOK
══════════════════════════════════════════════════════ */
function useRefData() {
  const [data, setData] = useState({ provinces: [], secteurs: [], metiers: [], regions: [], groupes: [] });
  const [status, setStatus] = useState('loading');
  const load = useCallback(() => {
    setStatus('loading');
    get(CHARTE_DATA, {}, { cache: { enabled: false } })
      .then(d => { setData(d); setStatus('ok'); })
      .catch(() => setStatus('error'));
  }, []);
  useEffect(() => { load(); }, [load]);
  // Reload when returning to the tab so newly published métiers appear without a hard refresh.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') load();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [load]);
  return { data, status };
}

/* ══════════════════════════════════════════════════════
   MICRO COMPONENTS — identical, only text colors updated
══════════════════════════════════════════════════════ */
function Eyebrow({ text, center = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14, justifyContent: center ? 'center' : 'flex-start' }}>
      <div style={{ position: 'relative', width: center ? 40 : 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
        <div className="scan-line" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
      </div>
      <span style={{
        fontFamily: "'DM Sans',sans-serif",
        fontSize: 'clamp(9px,1vw,10px)', fontWeight: 700,
        letterSpacing: '0.34em', textTransform: 'uppercase',
        background: 'linear-gradient(135deg,#00a050,#006233 50%,#008844)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
      }}>{text}</span>
      {center && (
        <div style={{ position: 'relative', width: 40, height: 1, overflow: 'hidden', flexShrink: 0 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to left,transparent,rgba(0,98,51,0.32))' }} />
          <div className="scan-line" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
        </div>
      )}
    </div>
  );
}

function StepBadge({ n }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 8, flexShrink: 0, background: 'rgba(0,98,51,0.08)', border: '1px solid rgba(0,98,51,0.22)', fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 700, color: 'rgba(0,98,51,0.9)' }}>{n}</div>
  );
}

function Sk({ w = '100%', h = 13, mb = 8 }) {
  return <div className="sk" style={{ width: w, height: h, marginBottom: mb }} />;
}

function Divider({ mb = 18, mt = 18 }) {
  return <div style={{ height: 1, background: 'linear-gradient(to right,rgba(0,98,51,0.12),transparent)', marginBottom: mb, marginTop: mt }} />;
}

/* ══════════════════════════════════════════════════════
   RESULTS PANEL
══════════════════════════════════════════════════════ */
function ResultsPanel({ results, loading, masseFem, critOblig, critsAdd }) {
  if (loading) return (
    <div style={{ padding: '32px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div className="spin" style={{ width: 30, height: 30, borderRadius: '50%', border: '2px solid rgba(0,98,51,0.12)', borderTopColor: GREEN }} />
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#006233' }}>Calcul en cours…</span>
    </div>
  );

  if (!results) return (
    <div style={{ padding: '32px 20px', textAlign: 'center' }}>
      <div style={{ width: 58, height: 58, borderRadius: '50%', border: '1px solid rgba(0,98,51,0.14)', background: 'rgba(0,98,51,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', fontSize: 22, opacity: 0.35 }}>⊕</div>
      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.1rem', color: '#006233', marginBottom: 5 }}>Aucun résultat</p>
      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#006233', lineHeight: 1.8, maxWidth: 180, margin: '0 auto' }}>Renseignez le formulaire et lancez le calcul</p>
    </div>
  );

  const bkRows = [
    { name: "Ratio Emploi / CAPEX", detail: `ratio = ${results.ratio_emploi_capex}`, val: results.prime_ratio },
    { name: "Prime genre", detail: `masse féminine = ${masseFem || 0}%`, val: results.prime_genre },
    { name: "Métier d'avenir", detail: `${results.metiers_count} métier(s) sélectionné`, val: results.prime_metier },
    { name: "Développement durable", detail: critOblig && critsAdd.length >= 2 ? `oblig. + ${critsAdd.length} crit. add.` : 'conditions incomplètes', val: results.prime_durable },
    { name: "Intégration locale", detail: results.integration_ratio != null ? `ratio = ${results.integration_ratio}%` : '—', val: results.prime_integration },
    { name: "Prime territoriale", detail: `${results.province || '—'} · ${CAT_META[results.categorie_province]?.label || '—'}`, val: results.prime_territoriale },
    { name: "Prime sectorielle", detail: results.secteur || '—', val: results.prime_sectorielle },
  ];

  return (
    <motion.div key="res-panel" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <div style={{ margin: '14px 16px 0', padding: '10px 16px', borderRadius: 10, background: 'rgba(0,98,51,0.06)', border: '1px solid rgba(0,98,51,0.20)', display: 'flex', alignItems: 'center', gap: 9 }}>
        <span className="pulse-dot" style={{ width: 7, height: 7, borderRadius: '50%', background: GREEN, flexShrink: 0, display: 'block' }} />
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, color: GREEN }}>Éligible — Prime totale : {results.prime_total}%</span>
      </div>
      {results.plafond_applique && (
        <div style={{ margin: '8px 16px 0', padding: '8px 14px', borderRadius: 10, background: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.22)', fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, color: '#dc2626' }}>
          ⚠ Plafond 30% appliqué — brut : {results.prime_total_raw}%
        </div>
      )}
      <div style={{ padding: '18px 16px 12px', textAlign: 'center' }}>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.34em', textTransform: 'uppercase', color: '#006233', marginBottom: 6 }}>Prime totale</p>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2.8rem,5vw,4rem)', fontWeight: 600, lineHeight: 1, background: `linear-gradient(135deg,${GREEN_L} 0%,${GREEN} 40%,${GREEN_MID} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.025em' }}>{results.prime_total}</span>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.5rem', fontWeight: 300, color: 'rgba(0,98,51,0.35)', marginTop: 4 }}>%</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: '0 16px 14px' }}>
        {[{ label: 'MDH', val: results.subvention_mdh }, { label: 'MAD', val: (results.subvention_mad || 0).toLocaleString('fr-MA'), gold: true }].map(s => (
          <div key={s.label} style={{ padding: '10px 12px', borderRadius: 10, border: '1px solid rgba(15,23,42,0.08)', background: 'rgba(15,23,42,0.02)' }}>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', color: '#006233', marginBottom: 4 }}>Subvention ({s.label})</p>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 700, color: s.gold ? GREEN : 'rgba(15,23,42,0.82)', lineHeight: 1 }}>{s.val}</p>
          </div>
        ))}
      </div>
      <div style={{ borderTop: '1px solid rgba(15,23,42,0.07)', padding: '12px 14px 16px' }}>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', color: '#006233', marginBottom: 10 }}>Détail des composantes</p>
        {bkRows.map(row => (
          <div key={row.name} className="brow">
            <div style={{ flex: 1, paddingRight: 8, minWidth: 0 }}>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#0f172a', lineHeight: 1.4, marginBottom: 1 }}>{row.name}</p>
              {row.detail && <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, color: '#006233', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.detail}</p>}
            </div>
            <span style={{ padding: '2px 7px', borderRadius: 100, fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, background: row.val > 0 ? 'rgba(0,98,51,0.08)' : 'rgba(15,23,42,0.05)', color: row.val > 0 ? GREEN : 'rgba(15,23,42,0.35)', marginRight: 6, whiteSpace: 'nowrap' }}>{row.val > 0 ? 'Oui' : 'Non'}</span>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, minWidth: 36, textAlign: 'right', color: row.val > 0 ? GREEN : 'rgba(15,23,42,0.25)' }}>{row.val > 0 ? `+${row.val}%` : '—'}</span>
          </div>
        ))}
      </div>
      {results.errors?.length > 0 && (
        <div style={{ padding: '0 16px 14px' }}>
          {results.errors.map((e, i) => <div key={i} style={{ padding: '9px 14px', borderRadius: 10, background: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.22)', fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#dc2626', marginTop: 7 }}>⚠ {e}</div>)}
        </div>
      )}
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════
   FORM SECTION CARD
══════════════════════════════════════════════════════ */
function FormCard({ num, title, tag, locked, delay = 0, children }) {
  return (
    <motion.div className={`card${locked ? ' card-locked' : ''}`} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}>
      <div className="noise" />
      <div className="accent-bar" />
      <div style={{ padding: '14px 20px 12px', borderBottom: '1px solid rgba(15,23,42,0.07)', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(15,23,42,0.01)', position: 'relative', zIndex: 1 }}>
        <StepBadge n={num} />
        <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 700, color: '#0f172a', flex: 1, letterSpacing: '-0.01em' }}>{title}</h2>
        {tag && <span style={{ padding: '3px 10px', borderRadius: 100, background: 'rgba(0,98,51,0.07)', border: '1px solid rgba(0,98,51,0.18)', fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, color: 'rgba(0,98,51,0.85)', letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>{tag}</span>}
      </div>
      <div style={{ padding: '18px 20px', position: 'relative', zIndex: 1 }}>{children}</div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════
   CTA BANNER
══════════════════════════════════════════════════════ */


/* ══════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
══════════════════════════════════════════════════════ */
export default function SimulateurChartePage() {
  useEffect(() => { injectCSS('__sim_css', GLOBAL_CSS); }, []);

  const { data: ref, status: refStatus } = useRefData();

  /* ── Form state ── */
  const [capex, setCapex] = useState('');
  const [emplois, setEmplois] = useState('');
  const [masseFem, setMasseFem] = useState('');
  const [secteur, setSecteur] = useState({ name: '', prime: 0 });
  const [regionFilter, setRegionFilter] = useState('');
  const [province, setProvince] = useState({ name: '', cat: 'HORS' });
  const [metiers, setMetiers] = useState([]);
  const [critOblig, setCritOblig] = useState(false);
  const [critsAdd, setCritsAdd] = useState([]);
  const [groupe, setGroupe] = useState({ value: '', label: '', seuil: 0 });
  const [achats, setAchats] = useState('');
  const [valeur, setValeur] = useState('');
  const [marge, setMarge] = useState('');
  const [ca, setCa] = useState('');
  const [results, setResults] = useState(null);
  const [apiErr, setApiErr] = useState('');
  const [loading, setLoading] = useState(false);

  /* ── Map state ── */
  const [selectedMapRegion, setSelectedMapRegion] = useState(null);

  /* ── Derived ── */
  const capexN = parseFloat(capex) || 0;
  const emploisN = parseInt(emplois) || 0;
  const eligible = (capexN >= 50 && emploisN >= 50) || emploisN >= 150;
  const hasInput = capex !== '' || emplois !== '';

  const ratio = capexN > 0 ? emploisN / capexN : 0;
  const ratioInfo = ratio >= 3 ? { pct: 10, txt: '≥ 3 → +10%' } : ratio >= 1.5 ? { pct: 7, txt: '≥ 1.5 → +7%' } : ratio >= 1 ? { pct: 5, txt: '≥ 1 → +5%' } : { pct: 0, txt: '< 1 → +0%' };

  const provincesFilt = useMemo(() => {
    if (!regionFilter) return ref.provinces;
    return ref.provinces.filter(p => (p.region || '').trim() === regionFilter.trim());
  }, [ref.provinces, regionFilter]);

  const integRatio = useMemo(() => {
    if (!groupe.value || !achats || !valeur || !marge || !ca) return null;
    const caV = parseFloat(ca); if (!caV) return null;
    return ((parseFloat(achats) + parseFloat(valeur) + parseFloat(marge)) / caV) * 100;
  }, [groupe.value, achats, valeur, marge, ca]);
  const integOk = integRatio !== null && integRatio >= groupe.seuil;

  const livePrime = useMemo(() => {
    if (!eligible) return 0;
    return Math.min(30,
      ratioInfo.pct +
      (parseFloat(masseFem) >= 30 ? 3 : 0) +
      (metiers.length > 0 ? 3 : 0) +
      (critOblig && critsAdd.length >= 2 ? 3 : 0) +
      (integOk ? 3 : 0) +
      (CAT_META[province.cat]?.rate || 0) +
      (secteur.name ? secteur.prime : 0)
    );
  }, [eligible, ratioInfo.pct, masseFem, metiers.length, critOblig, critsAdd.length, integOk, province.cat, secteur]);

  /* ── Handlers ── */
  const onSecteur = e => { const n = e.target.value; const f = ref.secteurs.find(s => s.name === n); setSecteur({ name: n, prime: f ? (Number(f.prime_pct) || 0) : 0 }); };
  const onRegion = e => { setRegionFilter(e.target.value); setProvince({ name: '', cat: 'HORS' }); };
  const onProvince = e => { const n = e.target.value; const f = ref.provinces.find(p => p.name === n); setProvince({ name: n, cat: f ? f.categorie : 'HORS' }); };
  const onGroupe = e => { const v = e.target.value; const f = ref.groupes.find(g => g.value === v); setGroupe(f ? { ...f } : { value: '', label: '', seuil: 0 }); setAchats(''); setValeur(''); setMarge(''); setCa(''); };
  const toggleMetier = n => setMetiers(p => p.includes(n) ? p.filter(x => x !== n) : [...p, n]);
  const toggleCrit = c => setCritsAdd(p => p.includes(c) ? p.filter(x => x !== c) : [...p, c]);

  const handleMapSelect = useCallback(slug => {
    if (!slug) {
      setSelectedMapRegion(null);
      setRegionFilter('');
      return;
    }
    setSelectedMapRegion(slug);
    const resolved = resolveRegionFromMapSlug(slug, ref.regions || []);
    if (resolved?.name) {
      setRegionFilter(resolved.name);
      setProvince({ name: '', cat: 'HORS' });
    } else {
      setRegionFilter('');
    }
  }, [ref.regions]);

  const resultsCardRef = useRef(null);

  const handleCalculate = async () => {
    setLoading(true); setApiErr(''); setResults(null);
    try {
      const json = await post(CHARTE_CALCULATE, {
        capex: capexN, emplois: emploisN,
        masse_feminine: parseFloat(masseFem) || 0,
        secteur: secteur.name, secteur_prime: secteur.prime,
        province: province.name, province_categorie: province.cat,
        metiers, critere_obligatoire: critOblig, criteres_simples: critsAdd,
        groupe: groupe.value,
        achats_locaux: achats || null, valeur_ajoutee: valeur || null,
        marge_brute: marge || null, chiffre_affaires: ca || null,
      });
      setResults(json);
      setTimeout(() => resultsCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch { setApiErr('Impossible de joindre le serveur. Vérifiez que le backend est démarré.'); }
    setLoading(false);
  };

  const handleReset = () => {
    setCapex(''); setEmplois(''); setMasseFem(''); setSecteur({ name: '', prime: 0 });
    setRegionFilter(''); setProvince({ name: '', cat: 'HORS' }); setMetiers([]);
    setCritOblig(false); setCritsAdd([]); setGroupe({ value: '', label: '', seuil: 0 });
    setAchats(''); setValeur(''); setMarge(''); setCa('');
    setResults(null); setApiErr(''); setSelectedMapRegion(null);
  };

  return (
    <div className="simulateur-charte-page" style={{ background: BG, minHeight: '100vh', color: '#0f172a' }}>

      {/* ══ HERO ══ */}
      <HeroSection />

      {/* ══ MAIN BODY ══ */}
      <div style={{ maxWidth: 1440, margin: '0 auto', padding: 'clamp(2rem,4vw,3.5rem) clamp(1.2rem,3vw,2.5rem) clamp(4rem,7vw,7rem)' }}>

        {/* Section heading — matches SectorsSection header block exactly */}
        <div
          style={{
            marginBottom: 'clamp(2rem,4vw,3.5rem)',
            display: 'flex', alignItems: 'flex-end',
            justifyContent: 'space-between', flexWrap: 'wrap', gap: 20,
          }}
        >
          <div>
            {/* Kicker — identical to SectorsSection */}
            <motion.div
              initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}
            >
              <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
                <div className="scan-line" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
              </div>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: '#0f172a' }}>
                DISPOSITIF PRINCIPAL
              </span>
            </motion.div>

            {/* H2 — exact SectorsSection: DM Sans 600, "Key Sectors Driving <green>Morocco's Growth</green>" pattern */}
            <motion.h2
              initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.78, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,3.2vw,2.5rem)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.02em', color: '#0f172a', margin: 0 }}
            >
              Calculez vos{' '}
              <span style={{ color: '#006233', fontWeight: 600 }}>primes éligibles</span>
            </motion.h2>

            {/* Thin green rule — identical to SectorsSection */}
            <motion.div
              initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              style={{ height: 1, width: 52, marginTop: 18, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }}
            />
          </div>
        </div>

        {/* ══ 3-COLUMN GRID ══ */}
        <div className="grid-main" style={{ display: 'grid', gridTemplateColumns: '310px 1fr 360px', gap: 'clamp(12px,1.8vw,22px)', alignItems: 'start' }}>

          {/* ─── COL 1 — MAP + RESULTS ─── */}
          <div className="col-left" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* MAP CARD */}
            <motion.div className="card" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}>
              <div className="noise" />
              <div className="accent-bar" />
              <div style={{ position: 'absolute', top: -40, right: -40, width: 130, height: 130, borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.05) 0%,transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />
              <div style={{ padding: '14px 18px 11px', borderBottom: '1px solid rgba(15,23,42,0.07)', display: 'flex', alignItems: 'center', gap: 10, position: 'relative', zIndex: 1 }}>
                <div style={{ width: 26, height: 26, borderRadius: 8, background: 'rgba(0,98,51,0.08)', border: '1px solid rgba(0,98,51,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>🗺</div>
                <div>
                  <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, fontWeight: 700, color: '#0f172a', marginBottom: 1 }}>Carte interactive</h3>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, color: '#006233', letterSpacing: '0.04em' }}>Cliquez une région pour la sélectionner</p>
                </div>
              </div>
              <div style={{ padding: '14px 14px 10px', position: 'relative', zIndex: 1 }}>
                <div style={{ maxWidth: 220, maxHeight: 280, margin: '0 auto', lineHeight: 0 }}>
                  <MoroccoMapReal selectedSlug={selectedMapRegion ?? ''} onRegionClick={handleMapSelect} className="sim-map" />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(15,23,42,0.07)' }}>
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#006233' }}>Interactive · Cliquez pour sélectionner</span>
                </div>
              </div>
            </motion.div>

            {/* RESULTS CARD */}
            <motion.div
              ref={resultsCardRef} id="resultats-simulation" className="card sticky-col"
              style={{ position: 'sticky', top: 16 }}
              initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              animate={results ? { borderColor: 'rgba(0,98,51,0.22)', boxShadow: `0 20px 60px rgba(0,0,0,0.07), 0 0 0 1px rgba(0,98,51,0.08)` } : {}}
            >
              <div className="noise" />
              <div className="accent-bar" />
              <div style={{ padding: '14px 18px 12px', borderBottom: '1px solid rgba(15,23,42,0.07)', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(15,23,42,0.01)', position: 'relative', zIndex: 1 }}>
                <StepBadge n="05" />
                <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, fontWeight: 700, color: '#0f172a', flex: 1 }}>Résultats de simulation</h3>
                <AnimatePresence>
                  {results && (
                    <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} className="pulse-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN, display: 'block', flexShrink: 0 }} />
                  )}
                </AnimatePresence>
              </div>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <AnimatePresence mode="wait">
                  <ResultsPanel key={results ? 'has' : 'empty'} results={results} loading={loading} masseFem={masseFem} critOblig={critOblig} critsAdd={critsAdd} />
                </AnimatePresence>
                {results && (
                  <div style={{ padding: '0 16px 16px', borderTop: '1px solid rgba(15,23,42,0.07)', paddingTop: 14, marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => downloadChartePdf({
                        inputs: { capex, emplois, masseFem, secteur, province, metiers, critOblig, critsAdd, groupe, achats, valeur, marge, ca },
                        results,
                      })}
                      style={{ width: '100%', padding: '10px 16px', borderRadius: 10, border: '1px solid rgba(0,98,51,0.25)', background: 'rgba(0,98,51,0.06)', color: '#006233', fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,98,51,0.12)'; e.currentTarget.style.borderColor = 'rgba(0,98,51,0.4)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(0,98,51,0.06)'; e.currentTarget.style.borderColor = 'rgba(0,98,51,0.25)'; }}
                    >
                      Télécharger le relevé (PDF)
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* ─── COL 2 — FORM ─── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* 01 ÉLIGIBILITÉ */}
            <FormCard num="01" title="Éligibilité & Informations générales" delay={0}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }} className="row-2">
                <div>
                  <label className="flabel">CAPEX — Investissement (MDH) *</label>
                  <input className="inp " type="number" min="0" step="0.1" value={capex} onChange={e => setCapex(e.target.value)} placeholder="ex : 100" />
                  <p className="hint">Min. 50 MDH + 50 emplois</p>
                </div>
                <div>
                  <label className="flabel">Emplois stables à créer *</label>
                  <input className="inp" type="number" min="0" value={emplois} onChange={e => setEmplois(e.target.value)} placeholder="ex : 75" />
                  <p className="hint">OU ≥ 150 emplois (seuil alternatif)</p>
                </div>
              </div>
              <AnimatePresence>
                {hasInput && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className={`banner ${eligible ? 'banner-ok' : 'banner-bad'}`} style={{ marginBottom: 14 }}>
                    <span style={{ fontSize: 15, flexShrink: 0 }}>{eligible ? '✓' : '✗'}</span>
                    <span>{eligible ? <>Projet <strong>éligible</strong>{capexN > 0 && <> · Ratio = <strong>{ratio.toFixed(2)}</strong> emplois/MDH → <strong>+{ratioInfo.pct}%</strong></>}</> : 'Non éligible : CAPEX ≥ 50 MDH et Emplois ≥ 50, ou Emplois ≥ 150.'}</span>
                  </motion.div>
                )}
              </AnimatePresence>
              <Divider mt={0} mb={14} />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }} className="row-2">
                <div>
                  <label className="flabel">% Masse salariale féminine</label>
                  <input className="inp" type="number" min="0" max="100" value={masseFem} onChange={e => setMasseFem(e.target.value)} placeholder="ex : 45" disabled={!eligible} />
                  <p className={`hint ${parseFloat(masseFem) >= 30 ? 'hint-ok' : 'hint-warn'}`}>{parseFloat(masseFem) >= 30 ? '✓ Prime genre : +3%' : 'Seuil : ≥ 30% → +3%'}</p>
                </div>
                <div>
                  <label className="flabel">Secteur — Prime sectorielle</label>
                  <select className="inp sel" value={secteur.name} onChange={onSecteur} disabled={!eligible || refStatus !== 'ok'}>
                    <option value="">— Aucun secteur (0%) —</option>
                    {ref.secteurs.map(s => <option key={s.id} value={s.name}>{s.name} (+{s.prime_pct}%)</option>)}
                  </select>
                  <p className={`hint ${secteur.name ? 'hint-ok' : ''}`}>{secteur.name ? `✓ +${secteur.prime}% prime sectorielle` : 'Sélectionner un secteur'}</p>
                </div>
              </div>
              <Divider />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="row-2">
                <div>
                  <label className="flabel">Filtrer par région</label>
                  <select className="inp sel" value={regionFilter} onChange={onRegion} disabled={!eligible || refStatus !== 'ok'}>
                    <option value="">— Toutes régions ({ref.provinces.length} prov.) —</option>
                    {ref.regions.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                  <p className={`hint ${regionFilter && provincesFilt.length === 0 ? 'hint-warn' : 'hint-info'}`}>{regionFilter ? (provincesFilt.length > 0 ? `${provincesFilt.length} province(s)` : ' Aucune province') : '← Ou cliquez la carte'}</p>
                </div>
                <div>
                  <label className="flabel">Province — Prime territoriale</label>
                  <select className="inp sel" value={province.name} onChange={onProvince} disabled={!eligible || refStatus !== 'ok'}>
                    <option value="">— Choisir une province —</option>
                    {['A', 'B', 'HORS'].map(cat => {
                      const list = provincesFilt.filter(p => (p.categorie || 'HORS').toUpperCase() === cat);
                      return list.length ? (<optgroup key={cat} label={cat === 'A' ? '● Cat. A — +10%' : cat === 'B' ? '● Cat. B — +15%' : '● Hors catégorie — 0%'}>{list.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}</optgroup>) : null;
                    })}
                  </select>
                  <p className={`hint ${province.name && province.cat !== 'HORS' ? 'hint-ok' : ''}`}>{province.name ? `✓ ${CAT_META[province.cat]?.label} → +${CAT_META[province.cat]?.rate}%` : 'Cat. A → +10%  ·  Cat. B → +15%'}</p>
                </div>
              </div>
            </FormCard>

            {/* 02 MÉTIER D'AVENIR */}
            <FormCard num="02" title="Prime métier d'avenir" tag="+3% si ≥ 1 métier" locked={!eligible} delay={0.04}>
              <label className="flabel">Sélectionner vos métiers</label>
              <div className="mbox">
                {refStatus === 'loading' && <div style={{ padding: '12px 8px' }}>{[82, 64, 74, 58, 88].map((w, i) => <Sk key={i} w={`${w}%`} h={12} mb={7} />)}</div>}
                {refStatus === 'error' && <div style={{ padding: '14px 12px', fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#006233' }}>Données indisponibles — vérifiez que le backend tourne.</div>}
                {refStatus === 'ok' && ref.metiers.map(m => (
                  <label key={m.id} className={`mitem ${metiers.includes(m.name) ? 'on' : ''}`} onClick={() => toggleMetier(m.name)}>
                    <input type="checkbox" checked={metiers.includes(m.name)} readOnly style={{ accentColor: GREEN, width: 14, height: 14, flexShrink: 0 }} />
                    {m.name}
                  </label>
                ))}
              </div>
              <p className={`hint ${metiers.length > 0 ? 'hint-ok' : ''}`} style={{ marginTop: 8 }}>{metiers.length > 0 ? `✓ ${metiers.length} métier(s) sélectionné(s) → +3%` : 'Aucun → 0%'}</p>
            </FormCard>

            {/* 03 DÉVELOPPEMENT DURABLE */}
            <FormCard num="03" title="Développement durable" tag="+3% si conditions remplies" locked={!eligible} delay={0.08}>
              <div className="banner banner-gold" style={{ marginBottom: 16 }}>
                <span style={{ fontSize: 14, flexShrink: 0 }}>ℹ</span>
                <span><strong style={{ color: GREEN_L }}>+3%</strong> accordés si : critère obligatoire <strong style={{ color: '#0f172a' }}>ET</strong> au moins 2 critères additionnels cochés.</span>
              </div>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#006233', marginBottom: 8 }}>① Critère obligatoire</p>
              <label className={`chk ${critOblig ? 'on' : ''}`} style={{ width: '100%', marginBottom: 16 }} onClick={() => setCritOblig(v => !v)}>
                <input type="checkbox" checked={critOblig} readOnly style={{ accentColor: GREEN, flexShrink: 0, marginTop: 2 }} />
                Utilisation des eaux non conventionnelles (recyclées / dessalées / réutilisées) et mise en place d'un système d'économie d'eau
              </label>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#006233', marginBottom: 8 }}>② Critères additionnels (≥ 2 requis)</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }} className="row-2">
                {CRITERES_DD.map(c => (
                  <label key={c} className={`chk ${critsAdd.includes(c) ? 'on' : ''}`} onClick={() => toggleCrit(c)}>
                    <input type="checkbox" checked={critsAdd.includes(c)} readOnly style={{ accentColor: GREEN, flexShrink: 0, marginTop: 2 }} />
                    {c}
                  </label>
                ))}
              </div>
              <p className={`hint ${critOblig && critsAdd.length >= 2 ? 'hint-ok' : critsAdd.length > 0 || critOblig ? 'hint-warn' : ''}`} style={{ marginTop: 10 }}>
                {critOblig && critsAdd.length >= 2 ? `✓ Conditions remplies (${critsAdd.length} critère(s) add.) → +3%` : !critOblig && critsAdd.length > 0 ? 'Critère obligatoire non coché → 0%' : critOblig && critsAdd.length < 2 ? `${critsAdd.length}/2 critères additionnels — encore ${2 - critsAdd.length} requis` : 'Cochez critère obligatoire + ≥ 2 critères additionnels'}
              </p>
            </FormCard>

            {/* 04 INTÉGRATION LOCALE */}
            <FormCard num="04" title="Intégration locale" tag="+3% si ratio atteint" locked={!eligible} delay={0.12}>
              <div style={{ marginBottom: 16 }}>
                <label className="flabel">Groupe d'intégration</label>
                <select className="inp sel" value={groupe.value} onChange={onGroupe}>
                  <option value="">— Choisir un groupe —</option>
                  {ref.groupes.map(g => <option key={g.value} value={g.value}>{g.label} (seuil ≥ {g.seuil}%)</option>)}
                </select>
                {groupe.value && <p className="hint hint-info">Formule : (Achats + VA + MB) / CA × 100 ≥ {groupe.seuil}%</p>}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }} className="row-2">
                <div><label className="flabel">Achats locaux (MAD)</label><input className="inp" type="number" min="0" value={achats} onChange={e => setAchats(e.target.value)} placeholder="0" disabled={!groupe.value} /></div>
                <div><label className="flabel">Valeur ajoutée locale (MAD)</label><input className="inp" type="number" min="0" value={valeur} onChange={e => setValeur(e.target.value)} placeholder="0" disabled={!groupe.value} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="row-2">
                <div><label className="flabel">Marge brute (MAD)</label><input className="inp" type="number" min="0" value={marge} onChange={e => setMarge(e.target.value)} placeholder="0" disabled={!groupe.value} /></div>
                <div><label className="flabel">Chiffre d'affaires (MAD)</label><input className="inp" type="number" min="0" value={ca} onChange={e => setCa(e.target.value)} placeholder="0" disabled={!groupe.value} /></div>
              </div>
              <AnimatePresence>
                {integRatio !== null && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`banner ${integOk ? 'banner-ok' : 'banner-bad'}`} style={{ marginTop: 14 }}>
                    <span style={{ fontSize: 14, flexShrink: 0 }}>{integOk ? '✓' : '✗'}</span>
                    <span>Ratio = <strong>{integRatio.toFixed(2)}%</strong> (seuil ≥ {groupe.seuil}%) → <strong>{integOk ? '+3% éligible' : '0% — seuil non atteint'}</strong></span>
                  </motion.div>
                )}
              </AnimatePresence>
            </FormCard>

            {/* ACTION BUTTONS */}
            <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-gold" style={{ flex: 1 }} onClick={handleCalculate} disabled={!eligible || loading || refStatus !== 'ok'}>
                  {loading
                    ? <span style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}><span className="spin" style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#ffffff', display: 'inline-block' }} />Calcul en cours…</span>
                    : 'Calculer les primes'}
                </button>
              </div>
              <AnimatePresence>
                {apiErr && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} style={{ marginTop: 12, padding: '12px 16px', borderRadius: 10, background: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.22)', fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#dc2626' }}>
                    ⚠ {apiErr}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* ─── COL 3 — SIDEBAR ─── */}
          <div className="col-right" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ position: 'sticky', top: 16, zIndex: 5, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <button type="button" className="btn-ghost" onClick={handleReset} style={{ padding: '10px 18px', fontSize: 13 }}>
                  Réinitialiser
                </button>
              </div>
              <motion.div className="card" initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}>
                <div className="noise" />
                <div className="accent-bar" />
                <div style={{ padding: '14px 18px 12px', borderBottom: '1px solid rgba(15,23,42,0.07)', position: 'relative', zIndex: 1 }}>
                  <Eyebrow text="Aperçu du projet" />
                  <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.3rem', fontWeight: 300, color: '#0f172a', lineHeight: 1.2 }}>Récapitulatif <em className="gold-text" style={{ fontStyle: 'italic', fontWeight: 600 }}>live</em></h3>
                </div>
                <div style={{ padding: '14px 18px', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, padding: '10px 14px', borderRadius: 10, background: eligible ? 'rgba(0,98,51,0.06)' : 'rgba(15,23,42,0.03)', border: `1px solid ${eligible ? 'rgba(0,98,51,0.18)' : 'rgba(15,23,42,0.08)'}` }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: eligible ? GREEN : 'rgba(15,23,42,0.25)', flexShrink: 0 }} />
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, color: eligible ? GREEN : 'rgba(15,23,42,0.4)' }}>{eligible ? 'Projet éligible' : hasInput ? 'Non éligible' : 'En attente'}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { label: 'CAPEX', val: capexN > 0 ? `${capexN} MDH` : '—', on: capexN > 0, good: true, sub: '' },
                      { label: 'Emplois', val: emploisN > 0 ? `${emploisN} postes` : '—', on: emploisN > 0, good: true, sub: '' },
                      { label: 'Ratio E/C', val: ratio > 0 ? ratio.toFixed(2) : '—', on: ratio > 0, good: ratio > 0, sub: ratio > 0 ? `+${ratioInfo.pct}%` : '' },
                      { label: 'Genre', val: parseFloat(masseFem) > 0 ? `${masseFem}%` : '—', on: parseFloat(masseFem) >= 30, good: true, sub: parseFloat(masseFem) >= 30 ? '+3%' : '' },
                      { label: 'Secteur', val: secteur.name || '—', on: !!secteur.name, good: true, sub: secteur.name ? `+${secteur.prime}%` : '' },
                      { label: 'Province', val: province.name || '—', on: !!province.name, good: province.cat !== 'HORS', sub: province.name ? `+${CAT_META[province.cat]?.rate}%` : '' },
                      { label: 'Métiers', val: metiers.length > 0 ? `${metiers.length}x` : '—', on: metiers.length > 0, good: true, sub: metiers.length > 0 ? '+3%' : '' },
                      { label: 'Durabilité', val: critOblig && critsAdd.length >= 2 ? '✓ OK' : '—', on: critOblig && critsAdd.length >= 2, good: true, sub: critOblig && critsAdd.length >= 2 ? '+3%' : '' },
                      { label: 'Intégration', val: integOk ? `${integRatio?.toFixed(1)}%` : '—', on: integOk, good: true, sub: integOk ? '+3%' : '' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 9, background: item.on ? 'rgba(0,98,51,0.05)' : 'transparent', border: `1px solid ${item.on ? 'rgba(0,98,51,0.14)' : 'transparent'}`, transition: 'all 0.25s' }}>
                        <span style={{ width: 4, height: 4, borderRadius: '50%', background: item.on ? (item.good ? GREEN : GREEN_MID) : 'rgba(15,23,42,0.20)', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#006233' }}>{item.label}</span>
                          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: item.on ? 'rgba(15,23,42,0.85)' : 'rgba(15,23,42,0.30)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.3, marginTop: 1 }}>{item.val}</p>
                        </div>
                        {item.sub && <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, fontWeight: 700, color: GREEN, background: 'rgba(0,98,51,0.08)', border: '1px solid rgba(0,98,51,0.18)', padding: '2px 8px', borderRadius: 100, whiteSpace: 'nowrap' }}>{item.sub}</span>}
                      </div>
                    ))}
                  </div>
                  {eligible && (
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} style={{ marginTop: 14, padding: '14px 16px', borderRadius: 12, background: 'rgba(0,98,51,0.05)', border: '1px solid rgba(0,98,51,0.16)', textAlign: 'center' }}>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'rgba(0,98,51,0.45)', marginBottom: 6 }}>Estimation prime</p>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '2.5rem', fontWeight: 600, lineHeight: 1, background: `linear-gradient(135deg,${GREEN_L},${GREEN} 50%,${GREEN_MID})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{livePrime}%</p>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, color: '#006233', marginTop: 4 }}>avant calcul officiel</p>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>

        </div>
      </div>


    </div>
  );
}