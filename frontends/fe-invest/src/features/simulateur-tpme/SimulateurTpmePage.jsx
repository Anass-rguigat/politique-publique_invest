import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { motion, AnimatePresence, useInView, useScroll, useTransform } from "framer-motion";
import MoroccoMapReal from "../../components/common/MoroccoMapReal";

import { get, post } from "../../api/client";
import { TPME_DATA, TPME_CALCULATE } from "../../api/endpoints";
import { downloadTpmePdf } from "../../utils/pdfSimulationReport";
import { resolveRegionFromMapSlug, mapSlugFromRegionName } from "../../utils/simulateurRegionFromMapSlug";
import HeroSection from './components/HeroSection';

const GREEN = '#006233';
const GREEN_L = '#00a050';
const GREEN_M = '#008844';
const BG = '#ffffff';
const BG2 = '#f8faf9';

const CAT_META = {
  A: { rate: 10, label: 'Catégorie A', color: GREEN, badge: 'rgba(0,98,51,0.08)', border: 'rgba(0,98,51,0.22)' },
  B: { rate: 15, label: 'Catégorie B', color: '#2563eb', badge: 'rgba(37,99,235,0.08)', border: 'rgba(37,99,235,0.22)' },
  HORS: { rate: 0, label: 'Hors catégorie', color: '#0f172a', badge: 'rgba(15,23,42,0.05)', border: 'rgba(15,23,42,0.10)' },
};

/* ══════════════════════════════════════════════════════
   GLOBAL CSS — white/light theme, DM Sans only
══════════════════════════════════════════════════════ */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400;1,9..40,500;1,9..40,600&display=swap');
*,*::before,*::after{box-sizing:border-box}

@keyframes _shimmer{from{background-position:0% 50%}to{background-position:300% 50%}}
.gold-text{background:linear-gradient(110deg,#004d20 0%,#006233 18%,#00b859 36%,#008844 50%,#006233 68%,#00a050 82%,#004d20 100%);background-size:300% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:_shimmer 9s linear infinite}

@keyframes _scan{from{top:-2px}to{top:calc(100% + 2px)}}
.scan-line{animation:_scan 3.2s ease-in-out infinite}

@keyframes _pulse{0%,100%{box-shadow:0 0 0 0 rgba(0,98,51,0)}50%{box-shadow:0 0 0 8px rgba(0,98,51,0)}}
.pulse-dot{animation:_pulse 2.8s ease-out infinite}

@keyframes _spin{to{transform:rotate(360deg)}}
.spin{animation:_spin 0.75s linear infinite}

@keyframes _sk{0%{background-position:200% 0}100%{background-position:-200% 0}}
.sk{background:linear-gradient(90deg,rgba(15,23,42,0.05) 25%,rgba(15,23,42,0.09) 50%,rgba(15,23,42,0.05) 75%);background-size:200% 100%;animation:_sk 1.5s infinite;border-radius:8px}

.noise{position:absolute;inset:0;pointer-events:none;z-index:0;opacity:0.028;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-size:128px}

.inp{width:100%;background:#ffffff;border:1px solid rgba(15,23,42,0.15);border-radius:10px;color:#0f172a;font-family:'DM Sans',sans-serif;font-size:13.5px;padding:11px 14px;outline:none;appearance:none;-webkit-appearance:none;transition:border-color 0.25s,box-shadow 0.25s,background 0.25s}
.inp:focus{border-color:rgba(0,98,51,0.55);box-shadow:0 0 0 4px rgba(0,98,51,0.07);background:#ffffff}
.inp::placeholder{color:#006233}
.inp:disabled{opacity:0.25;cursor:not-allowed;pointer-events:none}
.inp-err{border-color:rgba(220,38,38,0.5)!important;box-shadow:0 0 0 3px rgba(220,38,38,0.07)!important}
.tpme-page input[type="number"]::-webkit-outer-spin-button,.tpme-page input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none!important;margin:0;opacity:0}
.tpme-page input[type="number"]{-moz-appearance:textfield!important}
.inp.sel{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23006233' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 13px center;padding-right:38px;cursor:pointer}
.inp.sel option,.inp.sel optgroup{background:#ffffff;color:#0f172a}

.card{background:#ffffff;border:1px solid rgba(15,23,42,0.10);border-radius:20px;position:relative;overflow:hidden;transition:border-color 0.3s,box-shadow 0.3s}
.card:hover{border-color:rgba(0,98,51,0.20);box-shadow:0 10px 50px rgba(0,0,0,0.07)}
.accent-bar{position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(to bottom,transparent,rgba(0,98,51,0.6),transparent);z-index:2}

.flabel{display:block;font-family:'DM Sans',sans-serif;font-size:9.5px;font-weight:700;letter-spacing:0.3em;text-transform:uppercase;color:#006233;margin-bottom:7px}

.hint{font-family:'DM Sans',sans-serif;font-size:10.5px;color:#006233;margin-top:5px;min-height:16px;line-height:1.55}
.hint-ok{color:#006233}
.hint-warn{color:#dc2626}
.hint-err{color:#dc2626}
.hint-info{color:#006233}

.banner{display:flex;align-items:flex-start;gap:12px;padding:13px 18px;border-radius:12px;border:1px solid;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;line-height:1.7}
.banner-ok{background:rgba(0,98,51,0.05);color:#006233;border-color:rgba(0,98,51,0.20)}
.banner-bad{background:rgba(220,38,38,0.05);color:#dc2626;border-color:rgba(220,38,38,0.22)}
.banner-gold{background:rgba(0,98,51,0.05);color:#006233;border-color:rgba(0,98,51,0.18)}
.banner-info{background:rgba(0,98,51,0.04);color:#006233;border-color:rgba(0,98,51,0.15)}

.tog-wrap{display:flex;gap:8px}
.tog{flex:1;padding:11px 8px;border-radius:10px;border:1px solid rgba(15,23,42,0.12);background:#ffffff;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;color:#0f172a;cursor:pointer;transition:all 0.2s cubic-bezier(0.22,1,0.36,1);text-align:center}
.tog:hover:not(:disabled){border-color:rgba(0,98,51,0.28);color:#006233;background:rgba(0,98,51,0.04)}
.tog.active-yes{background:rgba(0,98,51,0.07);border-color:rgba(0,98,51,0.35);color:#006233}
.tog.active-no{background:rgba(220,38,38,0.06);border-color:rgba(220,38,38,0.35);color:#dc2626}
.tog:disabled{opacity:0.22;cursor:not-allowed;pointer-events:none}

.btn-gold{flex:1;padding:15px 24px;background:linear-gradient(135deg,#008844 0%,#004d20 50%,#006233 100%);color:#ffffff;border:none;border-radius:12px;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:800;letter-spacing:0.04em;cursor:pointer;box-shadow:0 4px 30px rgba(0,98,51,0.22);transition:all 0.25s cubic-bezier(0.22,1,0.36,1)}
.btn-gold:hover:not(:disabled){transform:translateY(-2px);box-shadow:0 8px 48px rgba(0,98,51,0.38)}
.btn-gold:disabled{opacity:0.25;cursor:not-allowed;transform:none;box-shadow:none}
.btn-ghost{padding:15px 24px;background:transparent;border:1px solid rgba(15,23,42,0.15);color:#0f172a;border-radius:12px;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;cursor:pointer;transition:all 0.2s}
.btn-ghost:hover{border-color:rgba(220,38,38,0.35);color:#dc2626;background:rgba(220,38,38,0.05)}

.brow{display:flex;align-items:center;padding:11px 10px;border-radius:9px;border-bottom:1px solid rgba(15,23,42,0.06);transition:background 0.15s}
.brow:last-child{border-bottom:none}
.brow:hover{background:rgba(0,98,51,0.04)}

::-webkit-scrollbar{width:4px}
::-webkit-scrollbar-thumb{background:rgba(0,98,51,0.2);border-radius:2px}

@media(max-width:1200px){.tpme-grid{grid-template-columns:280px 1fr!important}.tpme-sidebar{display:none!important}}
@media(max-width:860px){.tpme-grid{grid-template-columns:1fr!important}.tpme-mapcol{order:-1}}
@media(max-width:560px){.row-2{grid-template-columns:1fr!important}}

.tpme-page .sim-map{max-width:100%;width:100%}
.tpme-page .sim-map svg{max-width:100%!important;height:auto!important;max-height:290px!important}
`;

function injectCSS(id, css) {
  if (document.getElementById(id)) return;
  const s = document.createElement('style');
  s.id = id; s.textContent = css;
  document.head.appendChild(s);
}

function useRefData() {
  const [data, setData] = useState({ regions: [], provinces: [], secteurs: [] });
  const [status, setStatus] = useState('loading');
  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    /* Pas de cache in-memory : évite listes vides / état incohérent au retour SPA (reload vide le cache). */
    get(TPME_DATA, {}, { cache: { enabled: false } })
      .then((d) => {
        if (cancelled) return;
        const regions = Array.isArray(d?.regions) ? d.regions : [];
        const provinces = Array.isArray(d?.provinces) ? d.provinces : [];
        const secteurs = Array.isArray(d?.secteurs) ? d.secteurs : [];
        setData({ regions, provinces, secteurs });
        setStatus('ok');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return { data, status };
}

/* ── Micro components ── */
function Eyebrow({ text, center = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14, justifyContent: center ? 'center' : 'flex-start' }}>
      <div style={{ position: 'relative', width: center ? 40 : 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
        <div className="scan-line" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
      </div>
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 700, letterSpacing: '0.34em', textTransform: 'uppercase', background: 'linear-gradient(135deg,#00a050,#006233 50%,#008844)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{text}</span>
      {center && <div style={{ position: 'relative', width: 40, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to left,transparent,rgba(0,98,51,0.32))' }} />
        <div className="scan-line" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
      </div>}
    </div>
  );
}

function StepBadge({ n }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 26, height: 26, borderRadius: 8, flexShrink: 0, background: 'rgba(0,98,51,0.08)', border: '1px solid rgba(0,98,51,0.22)', fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 700, color: 'rgba(0,98,51,0.9)' }}>{n}</div>
  );
}

function Divider({ mb = 16, mt = 16 }) {
  return <div style={{ height: 1, background: 'linear-gradient(to right,rgba(0,98,51,0.12),transparent)', marginBottom: mb, marginTop: mt }} />;
}

function Toggle({ label, value, onChange, disabled, trueLabel = 'Oui', falseLabel = 'Non' }) {
  return (
    <div>
      {label && <label className="flabel">{label}</label>}
      <div className="tog-wrap">
        <button type="button" className={`tog ${value === true ? 'active-yes' : ''}`} disabled={disabled} onClick={() => onChange(true)}>{trueLabel}</button>
        <button type="button" className={`tog ${value === false ? 'active-no' : ''}`} disabled={disabled} onClick={() => onChange(false)}>{falseLabel}</button>
      </div>
    </div>
  );
}

function FormCard({ num, title, tag, disabled, delay = 0, children }) {
  return (
    <motion.div
      className="card"
      style={{ opacity: disabled ? 0.35 : 1, pointerEvents: disabled ? 'none' : 'auto', filter: disabled ? 'saturate(0.12) brightness(0.95)' : 'none', transition: 'opacity 0.3s,filter 0.3s' }}
      initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }} transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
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

/* ── Results Panel ── */
function ResultsPanel({ results, loading, montant }) {
  if (loading) return (
    <div style={{ padding: '32px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div className="spin" style={{ width: 30, height: 30, borderRadius: '50%', border: '2px solid rgba(0,98,51,0.12)', borderTopColor: GREEN }} />
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#006233' }}>Calcul en cours…</span>
    </div>
  );

  if (!results) return (
    <div style={{ padding: '32px 20px', textAlign: 'center' }}>
      <div style={{ width: 58, height: 58, borderRadius: '50%', border: '1px solid rgba(0,98,51,0.14)', background: 'rgba(0,98,51,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', fontSize: 22, opacity: 0.35 }}>⊕</div>
      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.05rem', fontWeight: 600, color: '#006233', marginBottom: 5 }}>Aucun résultat</p>
      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#006233', lineHeight: 1.8, maxWidth: 200, margin: '0 auto' }}>Renseignez le formulaire et cliquez sur Calculer</p>
    </div>
  );

  if (!results.eligible) return (
    <motion.div key="ineligible" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div style={{ margin: '16px 16px 0', padding: '14px 18px', borderRadius: 12, background: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.22)', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ fontSize: 18, flexShrink: 0, marginTop: 1 }}>✗</span>
        <div>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 700, color: '#dc2626', marginBottom: 8 }}>Projet non éligible</p>
          {results.errors.map((e, i) => (
            <p key={i} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, color: '#dc2626', lineHeight: 1.6, marginBottom: 4 }}>· {e}</p>
          ))}
        </div>
      </div>
      <BreakdownTable results={results} />
    </motion.div>
  );

  return (
    <motion.div key="eligible" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div style={{ margin: '14px 16px 0', padding: '10px 16px', borderRadius: 10, background: 'rgba(0,98,51,0.06)', border: '1px solid rgba(0,98,51,0.20)', display: 'flex', alignItems: 'center', gap: 9 }}>
        <span className="pulse-dot" style={{ width: 7, height: 7, borderRadius: '50%', background: GREEN, flexShrink: 0, display: 'block' }} />
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, color: GREEN }}>Projet éligible — Prime totale : {results.prime_total}%</span>
      </div>
      {results.plafond_applique && (
        <div style={{ margin: '8px 16px 0', padding: '8px 14px', borderRadius: 10, background: 'rgba(220,38,38,0.05)', border: '1px solid rgba(220,38,38,0.22)', fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, color: '#dc2626' }}>
          ⚠ Plafond global 30% appliqué — brut : {results.prime_total_raw}%
        </div>
      )}
      <div style={{ padding: '18px 16px 10px', textAlign: 'center' }}>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.34em', textTransform: 'uppercase', color: '#006233', marginBottom: 6 }}>Prime totale</p>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2.8rem,5vw,4rem)', fontWeight: 700, lineHeight: 1, background: `linear-gradient(135deg,${GREEN_L} 0%,${GREEN} 40%,${GREEN_M} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.025em' }}>{results.prime_total}</span>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.4rem', fontWeight: 400, color: 'rgba(0,98,51,0.45)', marginTop: 6 }}>%</span>
        </div>
      </div>
      <div style={{ padding: '0 16px 14px' }}>
        <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(0,98,51,0.06)', border: '1px solid rgba(0,98,51,0.18)', textAlign: 'center' }}>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: '#006233', marginBottom: 4 }}>Subvention (MDH)</p>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.7rem', fontWeight: 700, lineHeight: 1, color: GREEN }}>
            {parseFloat(results.subvention_mdh.toFixed(4))} <span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'rgba(0,98,51,0.55)' }}>MDH</span>
          </p>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, color: '#006233', marginTop: 3 }}>= ({results.prime_total}% × {montant} MDH) ÷ 100</p>
        </div>
      </div>
      <BreakdownTable results={results} />
    </motion.div>
  );
}

function BreakdownTable({ results }) {
  const rows = [
    { name: 'Prime emploi (ratio)', detail: results.ratio != null ? `Ratio = ${results.ratio} emplois/MDH` : '—', val: results.prime_ratio },
    { name: 'Prime territoriale', detail: results.province_cat ? `Cat. ${results.province_cat}` : '—', val: results.prime_categorie },
    { name: 'Prime activité prioritaire', detail: results.activite_name || '— (non sélectionnée)', val: results.prime_activite },
  ];
  return (
    <div style={{ borderTop: '1px solid rgba(15,23,42,0.07)', padding: '12px 14px 16px' }}>
      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '0.3em', textTransform: 'uppercase', color: '#006233', marginBottom: 10 }}>Détail des composantes</p>
      {rows.map(row => (
        <div key={row.name} className="brow">
          <div style={{ flex: 1, paddingRight: 8, minWidth: 0 }}>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#0f172a', lineHeight: 1.4, marginBottom: 1 }}>{row.name}</p>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, color: '#006233', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.detail}</p>
          </div>
          <span style={{ padding: '2px 7px', borderRadius: 100, fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, background: row.val > 0 ? 'rgba(0,98,51,0.08)' : 'rgba(15,23,42,0.05)', color: row.val > 0 ? GREEN : '#006233', marginRight: 6, whiteSpace: 'nowrap' }}>{row.val > 0 ? 'Oui' : 'Non'}</span>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, minWidth: 40, textAlign: 'right', color: row.val > 0 ? GREEN : '#006233' }}>{row.val > 0 ? `+${row.val}%` : '—'}</span>
        </div>
      ))}
      <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 9, background: 'rgba(0,98,51,0.04)', border: '1px solid rgba(0,98,51,0.12)' }}>
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, color: '#0f172a' }}>Plafond global appliqué : <strong style={{ color: GREEN }}>30%</strong></p>
      </div>
    </div>
  );
}



/* ══════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════ */
export default function SimulateurTpmePage() {
  useEffect(() => { injectCSS('__tpme_css', GLOBAL_CSS); }, []);

  const { data: ref, status: refStatus } = useRefData();

  const [selectedMapRegion, setSelectedMapRegion] = useState(null);
  const [regionFilter, setRegionFilter] = useState('');
  const [province, setProvince] = useState({ name: '', cat: 'HORS' });
  const [apport, setApport] = useState('');
  const [secteurId, setSecteurId] = useState('');
  const [brancheId, setBrancheId] = useState('');
  const [activiteId, setActiviteId] = useState('');
  const [montant, setMontant] = useState('');
  const [emplois, setEmplois] = useState('');
  const [entreprisePub, setEntreprisePub] = useState(null);
  const [capital200, setCapital200] = useState(null);
  const [capitalPct, setCapitalPct] = useState('');
  const [societe3ans, setSociete3ans] = useState(null);
  const [caAnnees, setCaAnnees] = useState(['', '', '']);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiErr, setApiErr] = useState('');
  const resultsRef = useRef(null);

  const provincesFilt = useMemo(() => {
    if (!regionFilter) return ref.provinces;
    return ref.provinces.filter(p => (p.region || '').trim() === regionFilter.trim());
  }, [ref.provinces, regionFilter]);

  const selectedSecteur = useMemo(() => ref.secteurs.find(s => s.id === secteurId) || null, [ref.secteurs, secteurId]);
  const selectedBranche = useMemo(() => selectedSecteur?.branches.find(b => b.id === brancheId) || null, [selectedSecteur, brancheId]);

  const montantN = parseFloat(montant) || 0;
  const emploisN = parseInt(emplois) || 0;
  const apportN = parseFloat(apport) || 0;
  const capitalN = parseFloat(capitalPct) || 0;
  const ratio = montantN > 0 && emploisN > 0 ? emploisN / montantN : 0;
  const isTourisme = Boolean(selectedSecteur?.is_tourisme ?? selectedSecteur?.tourisme);
  const ratioMin = isTourisme ? 1.0 : 1.5;

  const gateProvince = !!province.name;
  const gateApport = gateProvince && apportN >= 10;
  const gateSecteur = gateApport && !!secteurId;
  const gateBranche = gateSecteur && !!brancheId;
  const gateMontant = gateBranche && montantN >= 1 && montantN <= 50;
  const gateEmplois = gateMontant && emploisN > 0 && ratio >= ratioMin;
  const gatePub = gateEmplois && entreprisePub === false;
  const gateCapital = gatePub && capital200 !== null;
  const gateCapPct = gateCapital && (capital200 === false || (capital200 === true && capitalN > 0 && capitalN < 25));
  const caValid = societe3ans === false || (societe3ans === true && caAnnees.some(v => parseFloat(v || 0) >= 1000000));
  const gateFinal = gateCapPct && societe3ans !== null && caValid;
  const hasAnyInput = !!(province.name || apport || secteurId || brancheId || montant || emplois || entreprisePub !== null || capital200 !== null || societe3ans !== null);

  const liveEstimate = useMemo(() => {
    if (!gateEmplois) return 0;
    const pCat = CAT_META[province.cat]?.rate || 0;
    const pAct = activiteId ? 10 : 0;
    const pRat = ratio >= 10 ? 10 : ratio >= 5 ? 7 : ratio >= 2 ? 5 : 0;
    return Math.min(30, pCat + pAct + pRat);
  }, [gateEmplois, province.cat, activiteId, ratio]);

  const onRegion = e => { setRegionFilter(e.target.value); setProvince({ name: '', cat: 'HORS' }); setSelectedMapRegion(e.target.value ? mapSlugFromRegionName(e.target.value) : null); };
  const onProvince = e => { const n = e.target.value; const f = ref.provinces.find(p => p.name === n); setProvince({ name: n, cat: f ? f.categorie : 'HORS' }); };
  const onSecteur = e => { setSecteurId(e.target.value); setBrancheId(''); setActiviteId(''); };
  const onBranche = e => { setBrancheId(e.target.value); setActiviteId(''); };

  const handleMapSelect = useCallback(slug => {
    if (!slug) { setRegionFilter(''); setProvince({ name: '', cat: 'HORS' }); setSelectedMapRegion(null); return; }
    const reg = resolveRegionFromMapSlug(slug, ref.regions || []);
    setRegionFilter(reg ? reg.name : '');
    setProvince({ name: '', cat: 'HORS' });
    setSelectedMapRegion(slug);
  }, [ref.regions]);

  const handleCalculate = async () => {
    setLoading(true); setApiErr(''); setResults(null);
    try {
      const selectedActivite = selectedBranche?.activites.find(a => a.id === activiteId);
      const json = await post(TPME_CALCULATE, {
        province_name: province.name, province_categorie: province.cat, apport: apportN,
        secteur_name: selectedSecteur?.name || '', branche_name: selectedBranche?.name || '',
        secteur_tourisme: isTourisme, activite_name: selectedActivite?.name || '',
        montant: montantN, emplois: emploisN, entreprise_publique: entreprisePub,
        capital_200: capital200, capital_pct: capitalN, societe_3ans: societe3ans,
        ca_annees: caAnnees.map(v => parseFloat(v) || 0),
      });
      setResults(json);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    } catch { setApiErr('Impossible de joindre le serveur. Vérifiez que le backend est démarré.'); }
    setLoading(false);
  };

  const handleReset = () => {
    setRegionFilter(''); setProvince({ name: '', cat: 'HORS' }); setSelectedMapRegion(null);
    setApport(''); setSecteurId(''); setBrancheId(''); setActiviteId(''); setMontant(''); setEmplois('');
    setEntreprisePub(null); setCapital200(null); setCapitalPct(''); setSociete3ans(null); setCaAnnees(['', '', '']);
    setResults(null); setApiErr('');
  };

  const ratioInfo = ratio >= 10 ? '+10%' : ratio >= 5 ? '+7%' : ratio >= 2 ? '+5%' : '+0%';
  const ratioOk = ratio >= ratioMin;

  return (
    <div id="simulateur-tpme" className="tpme-page" style={{ background: BG, minHeight: '100vh', color: '#0f172a' }}>

      <HeroSection />

      <div style={{ maxWidth: 1440, margin: '0 auto', padding: 'clamp(2rem,4vw,3.5rem) clamp(1.2rem,3vw,2.5rem) clamp(4rem,7vw,7rem)' }}>

        {/* Section heading — exact SectorsSection style */}
        <div style={{ marginBottom: 'clamp(2rem,4vw,3.5rem)', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}
            >
              <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
                <div className="scan-line" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
              </div>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: '#0f172a' }}>
                DISPOSITIF TPME
              </span>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.78, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,3.2vw,2.5rem)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.02em', color: '#0f172a', margin: 0 }}
            >
              Calculez votre{' '}
              <span style={{ color: '#006233', fontWeight: 600 }}>prime éligible</span>
            </motion.h2>
            <motion.div
              initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              style={{ height: 1, width: 52, marginTop: 18, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }}
            />
          </div>
        </div>

        <div className="tpme-grid" style={{ display: 'grid', gridTemplateColumns: '300px 1fr 340px', gap: 'clamp(12px,1.8vw,20px)', alignItems: 'start' }}>

          {/* ── COL 1: MAP + RESULTS ── */}
          <div className="tpme-mapcol" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            <motion.div className="card" initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}>
              <div className="noise" />
              <div className="accent-bar" />
              <div style={{ padding: '14px 18px 11px', borderBottom: '1px solid rgba(15,23,42,0.07)', display: 'flex', alignItems: 'center', gap: 10, position: 'relative', zIndex: 1 }}>
                <div style={{ width: 26, height: 26, borderRadius: 8, background: 'rgba(0,98,51,0.08)', border: '1px solid rgba(0,98,51,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, flexShrink: 0 }}>🗺</div>
                <div>
                  <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, fontWeight: 700, color: '#0f172a', marginBottom: 1 }}>Carte interactive</h3>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, color: '#006233' }}>Cliquez une région pour filtrer les provinces</p>
                </div>
              </div>
              <div style={{ padding: '14px 14px 10px', position: 'relative', zIndex: 1 }}>
                <div style={{ maxWidth: 230, maxHeight: 290, margin: '0 auto', lineHeight: 0 }}>
                  <MoroccoMapReal selectedSlug={selectedMapRegion ?? ''} onRegionClick={handleMapSelect} className="sim-map" />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(15,23,42,0.07)' }}>
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#006233' }}>Interactive · Cliquez pour filtrer</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              ref={resultsRef} id="resultats-tpme" className="card" style={{ position: 'sticky', top: 16 }}
              initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              animate={results?.eligible ? { borderColor: 'rgba(0,98,51,0.22)', boxShadow: '0 20px 60px rgba(0,0,0,0.07)' } : {}}
            >
              <div className="noise" />
              <div className="accent-bar" />
              <div style={{ padding: '14px 18px 12px', borderBottom: '1px solid rgba(15,23,42,0.07)', display: 'flex', alignItems: 'center', gap: 10, background: 'rgba(15,23,42,0.01)', position: 'relative', zIndex: 1 }}>
                <StepBadge n="03" />
                <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, fontWeight: 700, color: '#0f172a', flex: 1 }}>Résultats</h3>
                <AnimatePresence>
                  {results?.eligible && (
                    <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} className="pulse-dot" style={{ width: 8, height: 8, borderRadius: '50%', background: GREEN, display: 'block', flexShrink: 0 }} />
                  )}
                </AnimatePresence>
              </div>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <AnimatePresence mode="wait">
                  <ResultsPanel key={results ? JSON.stringify(results) : 'empty'} results={results} loading={loading} montant={montantN} />
                </AnimatePresence>
                {results && (
                  <div style={{ padding: '0 16px 16px', borderTop: '1px solid rgba(15,23,42,0.07)', paddingTop: 14, marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => downloadTpmePdf({
                        inputs: {
                          province, apport,
                          secteur: selectedSecteur?.name ?? '', branche: selectedBranche?.name ?? '',
                          activite: selectedBranche?.activites?.find(a => a.id === activiteId)?.name ?? '',
                          montant, emplois, entreprisePub, capital200, capitalPct, societe3ans, caAnnees,
                        },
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

          {/* ── COL 2: FORM ── */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            <FormCard num="01" title="Éligibilité & Informations générales" delay={0}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }} className="row-2">
                <div>
                  <label className="flabel">Filtrer par région</label>
                  <select
                    key={`tpme-reg-${refStatus}-${ref.regions.length}`}
                    className="inp sel"
                    value={regionFilter}
                    onChange={onRegion}
                    disabled={refStatus !== 'ok'}
                  >
                    <option value="">— Toutes régions ({ref.provinces?.length ?? 0} prov.) —</option>
                    {ref.regions.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                  <p className={`hint ${regionFilter && provincesFilt.length === 0 ? 'hint-warn' : 'hint-info'}`}>
                    {regionFilter ? (provincesFilt.length > 0 ? `${provincesFilt.length} province(s)` : 'Aucune province') : '← Ou cliquez la carte'}
                  </p>
                </div>
                <div>
                  <label className="flabel">Province / Préfecture *</label>
                  <select
                    key={`tpme-prov-${refStatus}-${ref.provinces.length}-${regionFilter || 'all'}`}
                    className="inp sel"
                    value={province.name}
                    onChange={onProvince}
                    disabled={refStatus !== 'ok'}
                  >
                    <option value="">— Sélectionnez une province —</option>
                    {['A', 'B', 'HORS'].map(cat => {
                      const list = provincesFilt.filter(p => (p.categorie || 'HORS').toUpperCase() === cat);
                      return list.length ? (
                        <optgroup key={cat} label={cat === 'A' ? '● Cat. A — +10%' : cat === 'B' ? '● Cat. B — +15%' : '● Hors catégorie — 0%'}>
                          {list.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                        </optgroup>
                      ) : null;
                    })}
                  </select>
                  {province.name
                    ? <p className={`hint ${province.cat !== 'HORS' ? 'hint-ok' : 'hint-info'}`}>✓ {CAT_META[province.cat]?.label} → +{CAT_META[province.cat]?.rate}%</p>
                    : <p className="hint hint-err">Sélection requise pour continuer</p>
                  }
                </div>
              </div>

              <Divider />

              <div style={{ marginBottom: 14 }}>
                <label className="flabel">Apport en fonds propres (%) *</label>
                <input className={`inp ${apport !== '' && apportN < 10 ? 'inp-err' : ''}`} type="number" min="0" max="100" value={apport} onChange={e => setApport(e.target.value)} placeholder="ex : 30" disabled={!gateProvince} />
                <p className={`hint ${apport === '' ? '' : apportN >= 10 ? 'hint-ok' : 'hint-err'}`}>
                  {apport === '' ? 'Doit être ≥ 10%' : apportN >= 10 ? `✓ ${apportN}% — Éligible` : `✗ ${apportN}% < 10% — Non éligible`}
                </p>
              </div>

              <Divider />

              <div style={{ marginBottom: 14 }}>
                <label className="flabel">Secteur * <span style={{ color: '#dc2626', fontWeight: 400, letterSpacing: '0.05em' }}>— obligatoire</span></label>
                <select
                  key={`tpme-sect-${refStatus}-${ref.secteurs.length}`}
                  className="inp sel"
                  value={secteurId}
                  onChange={onSecteur}
                  disabled={!gateApport || refStatus !== 'ok'}
                >
                  <option value="">— Sélectionnez un secteur —</option>
                  {ref.secteurs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                {secteurId
                  ? <p className="hint hint-ok">✓ {selectedSecteur?.name}{isTourisme ? ` — Ratio min. ${ratioMin} emploi/MDH (tourisme)` : ` — Ratio min. ${ratioMin} emplois/MDH`}</p>
                  : <p className="hint hint-err">Sélection requise pour continuer</p>
                }
              </div>

              <div style={{ marginBottom: 14, opacity: !secteurId ? 0.35 : 1, transition: 'opacity 0.3s' }}>
                <label className="flabel">Branche * <span style={{ color: '#dc2626', fontWeight: 400, letterSpacing: '0.05em' }}>— obligatoire</span></label>
                <select className="inp sel" value={brancheId} onChange={onBranche} disabled={!gateSecteur || !(selectedSecteur?.branches?.length)}>
                  <option value="">— Sélectionnez une branche —</option>
                  {(selectedSecteur?.branches || []).map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                {!secteurId
                  ? <p className="hint">Sélectionnez d'abord un secteur</p>
                  : brancheId
                    ? <p className="hint hint-ok">✓ {selectedBranche?.name}</p>
                    : <p className="hint hint-err">Sélection requise pour continuer</p>
                }
              </div>

              <div style={{ marginBottom: 14, opacity: !brancheId ? 0.35 : 1, transition: 'opacity 0.3s' }}>
                <label className="flabel">Activité prioritaire <span style={{ color: '#006233', fontWeight: 400, letterSpacing: '0.03em' }}>— optionnelle (+10% si sélectionnée)</span></label>
                <select className="inp sel" value={activiteId} onChange={e => setActiviteId(e.target.value)} disabled={!gateBranche || !(selectedBranche?.activites?.length)}>
                  <option value="">— (optionnel) aucune activité prioritaire —</option>
                  {(selectedBranche?.activites || []).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
                {!brancheId
                  ? <p className="hint">Sélectionnez d'abord une branche</p>
                  : !(selectedBranche?.activites?.length)
                    ? <p className="hint hint-info">Aucune activité publiée pour cette branche — créez-en une dans Admin → Activités (liée à cette branche)</p>
                    : activiteId
                      ? <p className="hint hint-ok">✓ Activité prioritaire → <strong style={{ color: GREEN_L }}>+10%</strong></p>
                      : <p className="hint hint-info">Aucune activité sélectionnée — prime activité = 0%</p>
                }
              </div>

              <Divider />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="row-2">
                <div>
                  <label className="flabel">Montant d'investissement (MDH) *</label>
                  <input className={`inp ${montant !== '' && (montantN < 1 || montantN > 50) ? 'inp-err' : ''}`} type="number" min="1" max="50" step="0.1" value={montant} onChange={e => setMontant(e.target.value)} placeholder="ex : 10" disabled={!gateBranche} />
                  <p className={`hint ${montant === '' ? '' : montantN >= 1 && montantN <= 50 ? 'hint-ok' : 'hint-err'}`}>
                    {montant === '' ? 'Doit être entre 1 et 50 MDH' : montantN >= 1 && montantN <= 50 ? `✓ ${montantN} MDH` : '✗ Hors plage 1–50 MDH'}
                  </p>
                </div>
                <div>
                  <label className="flabel">Nombre d'emplois stables à créer *</label>
                  <input className="inp" type="number" min="1" value={emplois} onChange={e => setEmplois(e.target.value)} placeholder="ex : 35" disabled={!gateMontant} />
                  {emplois !== '' && montantN > 0
                    ? <p className={`hint ${ratioOk ? 'hint-ok' : 'hint-err'}`}>Ratio = {ratio.toFixed(2)} emplois/MDH — min. {ratioMin} · {ratioInfo}</p>
                    : <p className="hint">Minimum requis : {ratioMin} emploi(s)/MDH</p>
                  }
                </div>
              </div>

              <AnimatePresence>
                {emploisN > 0 && montantN > 0 && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ marginTop: 12, overflow: 'hidden' }}>
                    <div className="banner banner-info">
                      <span style={{ fontSize: 13, flexShrink: 0 }}>ℹ</span>
                      <div style={{ fontSize: 12 }}>
                        <strong>Barème officiel (selon ratio emplois/MDH) :</strong>
                        <ul style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.9 }}>
                          <li>Ratio 2 à 5 → <strong>+5%</strong></li>
                          <li>Ratio 5 à 10 → <strong>+7%</strong></li>
                          <li>Ratio ≥ 10 → <strong>+10%</strong></li>
                        </ul>
                        <p style={{ marginTop: 6 }}>Ratio = Nb emplois ÷ Montant investissement (MDH)</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </FormCard>

            <FormCard num="02" title="Éligibilité entreprise" disabled={!gateEmplois} delay={0.06}>
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, color: '#0f172a', lineHeight: 1.6, marginBottom: 10 }}>
                  Votre entreprise est-elle publique / de droit public, ou a-t-elle au moins un actionnaire public ?
                </p>
                <Toggle value={entreprisePub} onChange={setEntreprisePub} disabled={!gateEmplois} />
                {entreprisePub === true && <p className="hint hint-err" style={{ marginTop: 8 }}>✗ Les entreprises publiques ne sont pas éligibles.</p>}
                {entreprisePub === false && <p className="hint hint-ok" style={{ marginTop: 8 }}>✓ Entreprise privée — Éligible</p>}
                {entreprisePub === null && <p className="hint">Seules les entreprises privées sans actionnaires publics sont éligibles.</p>}
              </div>

              <Divider />

              <div style={{ marginBottom: 16, opacity: (!gateEmplois || entreprisePub !== false) ? 0.25 : 1, pointerEvents: (!gateEmplois || entreprisePub !== false) ? 'none' : 'auto', transition: 'opacity 0.3s' }}>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, color: '#0f172a', lineHeight: 1.6, marginBottom: 10 }}>
                  Le capital de votre entreprise est-il détenu (même partiellement) par une société dont le CA dépasse 200 M DH ?
                </p>
                <Toggle value={capital200} onChange={v => { setCapital200(v); setCapitalPct(''); }} disabled={!gatePub} />
                {capital200 === false && <p className="hint hint-ok" style={{ marginTop: 8 }}>✓ Aucune société mère concernée — Éligible</p>}
                {capital200 === true && (
                  <>
                    <p className="hint hint-info" style={{ marginTop: 8 }}>Renseignez le % du capital détenu par cette société</p>
                    <div style={{ marginTop: 12 }}>
                      <label className="flabel">% du capital détenu (doit être &lt; 25%) *</label>
                      <input className={`inp ${capitalPct !== '' && capitalN >= 25 ? 'inp-err' : ''}`} type="number" min="0" max="100" step="0.1" value={capitalPct} onChange={e => setCapitalPct(e.target.value)} placeholder="ex : 15" />
                      {capitalPct !== '' && (
                        <p className={`hint ${capitalN < 25 && capitalN > 0 ? 'hint-ok' : 'hint-err'}`}>
                          {capitalN < 25 && capitalN > 0 ? `✓ ${capitalN}% < 25% — Éligible` : `✗ ${capitalN}% ≥ 25% — Non éligible`}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>

              <Divider />

              <div style={{ opacity: !gateCapPct ? 0.25 : 1, pointerEvents: !gateCapPct ? 'none' : 'auto', transition: 'opacity 0.3s' }}>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, color: '#0f172a', lineHeight: 1.6, marginBottom: 10 }}>
                  Votre société a-t-elle plus de 3 ans d'existence ?
                </p>
                <Toggle value={societe3ans} onChange={setSociete3ans} disabled={!gateCapPct} />
                <AnimatePresence>
                  {societe3ans === true && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden', marginTop: 14 }}>
                      {caAnnees.some(v => parseFloat(v || 0) >= 1000000)
                        ? <div className="banner banner-ok" style={{ marginBottom: 14 }}><span style={{ fontSize: 13, flexShrink: 0 }}>✓</span><span>Condition remplie — le bouton <strong>Calculer</strong> est maintenant actif.</span></div>
                        : <div className="banner banner-gold" style={{ marginBottom: 14 }}><span style={{ fontSize: 13, flexShrink: 0 }}>⚠</span><span>Saisissez le CA pour au moins une année. <strong style={{ color: GREEN_L }}>Au moins un CA doit être ≥ 1 000 000 DH</strong> pour activer le bouton Calculer.</span></div>
                      }
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }} className="row-2">
                        {['Année 1', 'Année 2', 'Année 3'].map((label, i) => {
                          const val = parseFloat(caAnnees[i] || 0);
                          const filled = caAnnees[i] !== '';
                          const isOk = filled && val >= 1000000;
                          const isErr = filled && val < 1000000;
                          return (
                            <div key={i}>
                              <label className="flabel">{label} — CA (DH)</label>
                              <input
                                className={`inp ${isErr ? 'inp-err' : ''}`}
                                type="number" min="0" step="1000"
                                value={caAnnees[i]}
                                onChange={e => { const v = [...caAnnees]; v[i] = e.target.value; setCaAnnees(v); }}
                                placeholder="ex : 1 500 000"
                                style={{ borderColor: isOk ? 'rgba(0,98,51,0.5)' : isErr ? 'rgba(220,38,38,0.5)' : undefined, boxShadow: isOk ? '0 0 0 3px rgba(0,98,51,0.07)' : undefined, transition: 'border-color 0.25s,box-shadow 0.25s' }}
                              />
                              {isOk && <p className="hint hint-ok">✓ {val.toLocaleString('fr-MA')} DH — valide</p>}
                              {isErr && <p className="hint hint-err">✗ {val.toLocaleString('fr-MA')} DH &lt; 1 000 000</p>}
                              {!filled && <p className="hint">—</p>}
                            </div>
                          );
                        })}
                      </div>
                      <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 10, background: caAnnees.some(v => parseFloat(v || 0) >= 1000000) ? 'rgba(0,98,51,0.06)' : 'rgba(15,23,42,0.03)', border: `1px solid ${caAnnees.some(v => parseFloat(v || 0) >= 1000000) ? 'rgba(0,98,51,0.20)' : 'rgba(15,23,42,0.08)'}`, display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.3s' }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', flexShrink: 0, background: caAnnees.some(v => parseFloat(v || 0) >= 1000000) ? GREEN : 'rgba(15,23,42,0.25)' }} />
                        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, color: caAnnees.some(v => parseFloat(v || 0) >= 1000000) ? GREEN : '#0f172a' }}>
                          {caAnnees.some(v => parseFloat(v || 0) >= 1000000) ? '✓ Condition CA remplie — Calculer activé' : "En attente d'un CA ≥ 1 000 000 DH…"}
                        </span>
                      </div>
                    </motion.div>
                  )}
                  {societe3ans === false && (
                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="hint hint-ok" style={{ marginTop: 8 }}>✓ Société de moins de 3 ans — Éligible</motion.p>
                  )}
                </AnimatePresence>
              </div>
            </FormCard>

            <motion.div initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: 0.5 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn-gold" style={{ flex: 1 }} onClick={handleCalculate} disabled={!gateFinal || loading}>
                  {loading
                    ? <span style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}><span className="spin" style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#ffffff', display: 'inline-block' }} />Calcul en cours…</span>
                    : 'Calculer la prime'}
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

          {/* ── COL 3: LIVE SUMMARY ── */}
          <div className="tpme-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
                  <Eyebrow text="Aperçu live" />
                  <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.2rem', fontWeight: 600, color: '#0f172a', lineHeight: 1.2 }}>
                    Récapitulatif <span style={{ color: GREEN, fontWeight: 600 }}>live</span>
                  </h3>
                </div>
                <div style={{ padding: '14px 18px', position: 'relative', zIndex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, padding: '10px 14px', borderRadius: 10, background: gateFinal ? 'rgba(0,98,51,0.06)' : hasAnyInput ? 'rgba(220,38,38,0.05)' : 'rgba(15,23,42,0.02)', border: `1px solid ${gateFinal ? 'rgba(0,98,51,0.18)' : hasAnyInput ? 'rgba(220,38,38,0.18)' : 'rgba(15,23,42,0.08)'}`, transition: 'all 0.3s' }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', flexShrink: 0, background: gateFinal ? GREEN : hasAnyInput ? '#dc2626' : 'rgba(15,23,42,0.25)', transition: 'background 0.3s' }} />
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, color: gateFinal ? GREEN : hasAnyInput ? '#dc2626' : '#0f172a', transition: 'color 0.3s' }}>
                      {gateFinal ? 'Projet éligible' : hasAnyInput ? 'Non éligible' : 'En attente de saisie…'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { label: 'Province', val: province.name || '—', on: !!province.name, sub: province.name ? `+${CAT_META[province.cat]?.rate}%` : '' },
                      { label: 'Apport FP', val: apport ? `${apport}%` : '—', on: apportN >= 10, sub: apportN >= 10 ? '✓' : '' },
                      { label: 'Secteur', val: selectedSecteur?.name || '—', on: !!secteurId, sub: '' },
                      { label: 'Branche', val: selectedBranche?.name || '—', on: !!brancheId, sub: '' },
                      { label: 'Activité', val: selectedBranche?.activites.find(a => a.id === activiteId)?.name || '(aucune)', on: !!activiteId, sub: activiteId ? '+10%' : '0%' },
                      { label: 'Montant', val: montant ? `${montant} MDH` : '—', on: montantN >= 1 && montantN <= 50, sub: '' },
                      { label: 'Emplois', val: emplois ? `${emplois} postes` : '—', on: emploisN > 0, sub: '' },
                      { label: 'Ratio', val: ratio > 0 ? `${ratio.toFixed(2)}` : '—', on: ratioOk, sub: ratioOk ? ratioInfo : '' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 9, background: item.on ? 'rgba(0,98,51,0.05)' : 'transparent', border: `1px solid ${item.on ? 'rgba(0,98,51,0.14)' : 'transparent'}`, transition: 'all 0.25s' }}>
                        <span style={{ width: 4, height: 4, borderRadius: '50%', background: item.on ? GREEN : 'rgba(15,23,42,0.20)', flexShrink: 0 }} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: '#006233' }}>{item.label}</span>
                          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: item.on ? '#0f172a' : '#006233', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.3, marginTop: 1 }}>{item.val}</p>
                        </div>
                        {item.sub && <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10.5, fontWeight: 700, color: item.on ? GREEN : '#006233', background: item.on ? 'rgba(0,98,51,0.08)' : 'rgba(15,23,42,0.04)', border: `1px solid ${item.on ? 'rgba(0,98,51,0.18)' : 'rgba(15,23,42,0.08)'}`, padding: '2px 8px', borderRadius: 100, whiteSpace: 'nowrap' }}>{item.sub}</span>}
                      </div>
                    ))}
                  </div>
                  {gateEmplois && (
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} style={{ marginTop: 14, padding: '14px 16px', borderRadius: 12, background: 'rgba(0,98,51,0.05)', border: '1px solid rgba(0,98,51,0.16)', textAlign: 'center' }}>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'rgba(0,98,51,0.45)', marginBottom: 6 }}>Estimation prime</p>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '2.2rem', fontWeight: 700, lineHeight: 1, background: `linear-gradient(135deg,${GREEN_L},${GREEN} 50%,${GREEN_M})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{liveEstimate}%</p>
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