import { useState, useRef, useEffect } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Download, ExternalLink } from 'lucide-react';
import { resolveFileUrl } from '../../../api/contentApi';
import Kicker from './Kicker';
import { GREEN, DARK } from './ReglementationsConstants';

const DS_SLIDE = {
  enter: (d) => ({ x: d > 0 ? 24 : -24, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d) => ({ x: d > 0 ? -24 : 24, opacity: 0 }),
};

/** Même données API que le tableau du hero (`/api/portail/reglementations-documents`). */
export default function ProceduresAdministrativesSection({ tabs, loading }) {
  const sectionRef = useRef(null);
  const scrollRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, margin: '-60px' });
  const [cur, setCur] = useState(0);
  const [dir, setDir] = useState(1);

  const activeTabs = tabs ?? [];
  const currentTab = activeTabs[cur];
  const docs = currentTab?.docs ?? [];

  const go = (i) => {
    setDir(i > cur ? 1 : -1);
    setCur(i);
  };

  useEffect(() => {
    scrollRef.current?.scrollTo?.(0, 0);
  }, [cur]);

  useEffect(() => {
    if (cur >= activeTabs.length && activeTabs.length > 0) {
      setCur(0);
    }
  }, [activeTabs.length, cur]);

  const tableBlock = () => {
    if (loading) {
      return (
        <>
          <div className="ds-tabs" style={{ minHeight: 56 }}>
            <div className="ds-tab ds-on" style={{ cursor: 'default' }}>
              <div className="ds-tab-info">
                <span className="ds-tab-title" style={{ opacity: 0.6 }}>Chargement…</span>
              </div>
            </div>
            <div className="ds-tab" style={{ cursor: 'default' }}>
              <div className="ds-tab-info">
                <span className="ds-tab-title" style={{ opacity: 0.4 }}>…</span>
              </div>
            </div>
          </div>
          <div className="ds-panel-outer" style={{ minHeight: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#64748b' }}>Chargement des documents…</span>
          </div>
        </>
      );
    }

    if (!activeTabs.length) {
      return (
        <div className="ds-panel-outer" style={{ minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#64748b' }}>Aucun document disponible.</span>
        </div>
      );
    }

    return (
      <>
        <div className="ds-tabs">
          {activeTabs.map((t, i) => (
            <button key={t.id || i} type="button" className={`ds-tab${cur === i ? ' ds-on' : ''}`} onClick={() => go(i)}>
              <div className="ds-tab-info">
                <span className="ds-tab-title">{t.title}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="ds-panel-outer">
          <AnimatePresence custom={dir} mode="wait">
            <motion.div
              key={cur}
              custom={dir}
              variants={DS_SLIDE}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
             
              <div className="ds-scroll" ref={scrollRef}>
                {docs.map((doc, i) => (
                  <motion.div
                    key={doc.id || i}
                    className="ds-row"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.012, 0.14), duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <div className="ds-dot" />
                    <p className="ds-title">{doc.title}</p>
                    <div className="ds-meta">
                      {doc.badge && (
                        <span className={`ds-badge ${doc.badge === 'free' ? 'ds-badge-free' : 'ds-badge-paid'}`}>
                          {doc.bl}
                        </span>
                      )}
                      {doc.fileUrl && (
                        <button
                          type="button"
                          className="ds-link"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                            font: 'inherit',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                            color: '#006233',
                          }}
                          onClick={async (e) => {
                            e.preventDefault();
                            const url = resolveFileUrl(doc.fileUrl);
                            try {
                              const res = await fetch(url, { credentials: 'include' });
                              if (!res.ok) throw new Error(res.statusText);
                              const blob = await res.blob();
                              const blobUrl = URL.createObjectURL(blob);
                              const a = document.createElement('a');
                              a.href = blobUrl;
                              a.download = doc.fileName || (doc.fileUrl.split('/').pop() || 'document');
                              a.style.display = 'none';
                              document.body.appendChild(a);
                              a.click();
                              document.body.removeChild(a);
                              URL.revokeObjectURL(blobUrl);
                            } catch (_) {
                              window.open(url, '_self');
                            }
                          }}
                        >
                          <Download size={12} strokeWidth={2.5} />
                          Télécharger
                        </button>
                      )}
                      {!doc.fileUrl && doc.link && (
                        <a href={doc.link.href} className="ds-link" target="_blank" rel="noopener noreferrer">
                          <span style={{ width: 10, height: 1, background: 'linear-gradient(to right,#006233,transparent)', display: 'inline-block', flexShrink: 0 }} />
                          {doc.link.label}
                          <ExternalLink size={9} strokeWidth={2.5} />
                        </a>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </>
    );
  };

  return (
    <section
      ref={sectionRef}
      style={{
        background: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
        padding: 'clamp(3.5rem,7vw,5.5rem) 0 clamp(3rem,6vw,5rem)',
      }}
    >
      <div className="rgl-noise" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1360px', margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        <Kicker text="Formalités & dossiers" inView={inView} />

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 'clamp(1.35rem,3.2vw,2.1rem)',
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
            color: DARK,
            margin: '0 0 clamp(10px,1.5vw,14px)',
          }}
        >
          Procédures administratives
        </motion.h2>

       
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
        >
          {tableBlock()}
        </motion.div>

        
      </div>
    </section>
  );
}
