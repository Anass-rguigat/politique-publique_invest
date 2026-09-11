import { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, FileText, Download } from 'lucide-react';
import Kicker from './Kicker';
import { GREEN, DARK } from './ReglementationsConstants';
import { get } from '../../../api/client';
import { resolveFileUrl } from '../../../api/contentApi';
import { API_RAPPORTS_REGLEMENTATION } from '../../../api/endpoints';
import { usePortailRefresh } from '../../../hooks/usePortailRefresh';

const GAP = 14;
const RULE  = 'rgba(15,23,42,0.06)';
const G_08  = 'rgba(0,98,51,0.08)';
const G_12  = 'rgba(0,98,51,0.12)';

const SECTION_CSS = `
.rgl-doc-arr {
  width:clamp(32px,4vw,40px);height:clamp(32px,4vw,40px);border-radius:50%;
  border:1px solid rgba(0,0,0,0.10);background:#fff;
  display:flex;align-items:center;justify-content:center;
  color:#0f172a;cursor:pointer;flex-shrink:0;
  transition:background .18s,border-color .18s,transform .14s;
}
.rgl-doc-arr:hover{background:rgba(0,0,0,.05);border-color:rgba(0,0,0,.18);transform:scale(1.08);}
.rgl-doc-cta {
  display:inline-flex;align-items:center;justify-content:center;gap:9px;
  padding:clamp(9px,1.2vw,11px) clamp(16px,2.5vw,24px);
  border-radius:8px;border:1px solid rgba(0,98,51,0.32);
  background:rgba(0,98,51,0.05);
  font-family:'DM Sans',sans-serif;font-size:clamp(9px,1vw,10px);font-weight:700;
  letter-spacing:.2em;text-transform:uppercase;color:#006233;
  text-decoration:none;cursor:pointer;
  transition:background .2s,border-color .2s,transform .14s,box-shadow .2s;
  white-space:nowrap;width:100%;box-sizing:border-box;
}
.rgl-doc-cta:hover{background:rgba(0,98,51,0.08);border-color:rgba(0,98,51,0.20);transform:translateY(-1px);box-shadow:0 6px 20px rgba(0,98,51,0.12);}
.rgl-doc-track{scrollbar-width:none;}
.rgl-doc-track::-webkit-scrollbar{display:none;}

/* Card: fluid width on mobile, fixed on desktop */
.rgl-doc-card {
  border-radius:16px;border:1px solid rgba(15,23,42,0.06);
  background:#fff;overflow:hidden;
  transition:border-color .22s,box-shadow .22s,transform .28s;
  scroll-snap-align:start;flex-shrink:0;
  /* Desktop: fixed 280px */
  width:280px;min-width:280px;
}
.rgl-doc-card:hover{border-color:rgba(0,98,51,0.20);box-shadow:0 12px 40px rgba(0,98,51,0.09);transform:translateY(-4px);}

/* Mobile: cards fill the screen width */
@media(max-width:640px){
  .rgl-doc-card { width:clamp(220px,75vw,280px) !important; min-width:clamp(220px,75vw,280px) !important; }
}
`;

export default function DocumentationRapportsSection({ sectionRef, inView }) {
  const trackRef = useRef(null);
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRapports = useCallback(() => {
    get(API_RAPPORTS_REGLEMENTATION)
      .then((data) => {
        if (data && Array.isArray(data.items)) setItems(data.items);
        else setItems([]);
      })
      .catch(() => setItems([]));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    get(API_RAPPORTS_REGLEMENTATION)
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.items)) setItems(data.items);
        else if (!cancelled) setItems([]);
      })
      .catch(() => { if (!cancelled) setItems([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  usePortailRefresh(fetchRapports);

  const cardW = typeof window !== 'undefined' && window.innerWidth <= 640
    ? Math.min(Math.max(window.innerWidth * 0.75, 220), 280)
    : 280;

  const slide = (d) => trackRef.current?.scrollBy({ left: d * (cardW + GAP), behavior: 'smooth' });

  return (
    <section
      ref={sectionRef}
      style={{ background: '#ffffff', position: 'relative', overflow: 'hidden', padding: 'clamp(4rem,7vw,6rem) 0 clamp(2rem,4vw,4rem)' }}
    >
      <style>{SECTION_CSS}</style>
      <div className="rgl-noise" />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1360px', margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>

        {/* Header */}
        <div style={{ marginBottom: 'clamp(1.5rem,4vw,3.5rem)' }}>
          <Kicker text="Documentation officielle" inView={inView} />
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.4rem,3.2vw,2.6rem)', fontWeight: 600, lineHeight: 1.15, letterSpacing: '-.022em', color: DARK, margin: 0 }}
          >
            Rapports & <span style={{ color: GREEN }}>publications</span>
          </motion.h2>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ duration: 0.35, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ height: 1, width: 52, marginTop: 20, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }}
          />
        </div>

        {loading ? (
          <div style={{ minHeight: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#64748b' }}>Chargement des rapports…</span>
          </div>
        ) : !items.length ? (
          <div style={{ minHeight: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#64748b' }}>Aucun rapport disponible.</span>
          </div>
        ) : (
          <div>
            {/* Controls row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 10 }}>
              <span >
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="rgl-doc-arr" onClick={() => slide(-1)} aria-label="Précédent">
                  <ArrowLeft size={16} strokeWidth={2.2} />
                </button>
                <button type="button" className="rgl-doc-arr" onClick={() => slide(1)} aria-label="Suivant">
                  <ArrowRight size={16} strokeWidth={2.2} />
                </button>
              </div>
            </div>

            {/* Track */}
            <div
              ref={trackRef}
              className="rgl-doc-track"
              style={{ display: 'flex', gap: GAP, overflowX: 'auto', scrollSnapType: 'x mandatory', paddingBottom: 8 }}
            >
              {items.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.05, 0.2), duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="rgl-doc-card"
                  style={{ minHeight: 240, display: 'flex', flexDirection: 'column' }}
                >
                  {/* Top accent */}
                  <div style={{ height: 3, flexShrink: 0, background: `linear-gradient(90deg,${GREEN} 0%,#00a050 60%,transparent 100%)` }} />

                  <div style={{ padding: 'clamp(14px,2vw,18px)', flex: 1, display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
                    {/* Icon */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'flex-end', flexShrink: 0 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: G_08, border: `1px solid ${G_12}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <FileText size={15} style={{ color: GREEN }} />
                      </div>
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(12px,1vw,13.5px)', fontWeight: 600, color: DARK, lineHeight: 1.45, margin: 0, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {r.title}
                      </p>
                      {r.subtitle && (
                        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: DARK, margin: 0, flexShrink: 0 }}>{r.subtitle}</p>
                      )}
                    </div>

                    <div style={{ height: 1, background: RULE, flexShrink: 0 }} />

                    {/* CTA */}
                    {r.fileUrl ? (
                      <a
                        href={resolveFileUrl(r.fileUrl)}
                        download
                        className="rgl-doc-cta"
                        style={{ marginTop: 'auto' }}
                      >
                        <Download size={11} />Télécharger PDF
                      </a>
                    ) : (
                      <span className="rgl-doc-cta" style={{ marginTop: 'auto', opacity: 0.7, cursor: 'default' }}>
                        PDF non disponible
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}