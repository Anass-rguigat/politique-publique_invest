import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { GREEN, DARK, GREEN_SOFT, WHITE } from '../constants';
import { Kicker } from './Primitives';
import { fetchOpportunitesHero } from '../../../api/contentApi';
import { usePageHero } from '../../../hooks/usePageHero';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes skeleton-shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}

.hero-skeleton {
  background: linear-gradient(
    90deg,
    rgba(0,0,0,0.05) 0%,
    rgba(0,0,0,0.1) 50%,
    rgba(0,0,0,0.05) 100%
  );
  background-size: 1000px 100%;
  animation: skeleton-shimmer 2.2s infinite;
  border-radius: 12px;
}

.op-noise {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: 0.025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

.op-hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

@media (max-width: 640px) {
  .op-hero-grid {
    gap: 1.5rem;
  }
}
`;

export function HeroSection({ previewMode = false, previewData = null }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const { data: displayData, loading } = usePageHero({
    previewMode,
    previewData,
    fetchFn: fetchOpportunitesHero,
  });

  const subtitle = (displayData?.kicker || '').trim();
  const title = (displayData?.title || '').trim();
  const description = (displayData?.description || '').trim();
  const stats = Array.isArray(displayData?.cards) ? displayData.cards : [];

  const titleParts = title.split(/\s+/);
  const lastWord = titleParts.length > 1 ? titleParts.pop() : '';
  const titleStart = titleParts.join(' ');

  return (
    <>
      <style>{CSS}</style>
      <section ref={ref} className={previewMode ? "op-hero-section--preview" : undefined} style={{ background: WHITE, position: 'relative', overflow: 'hidden', padding: 'clamp(7.5rem,11vw,9.5rem) 0 clamp(3rem,6vw,5rem)' }}>
        <div className="op-noise" />
        <div style={{ position: 'absolute', top: '-5%', right: '-5%', width: '50%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,.04) 0%,transparent 68%)', pointerEvents: 'none', filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: '-8%', left: '-8%', width: '40%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,.025) 0%,transparent 70%)', pointerEvents: 'none', filter: 'blur(50px)' }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
          <div className="op-hero-grid" style={{ maxWidth: 640 }}>
            <div>
              {subtitle && (
                <motion.div initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
                  <Kicker>{subtitle}</Kicker>
                </motion.div>
              )}
              {(titleStart || lastWord) && (
                <motion.h1
                  initial={{ opacity: 0, y: 28 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.82, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2rem,4.2vw,3.6rem)', fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em', color: DARK, margin: '0 0 8px' }}
                >
                  {titleStart}{titleStart && lastWord ? ' ' : ''}
                  {lastWord && <span style={{ color: GREEN }}> {lastWord}</span>}
                </motion.h1>
              )}
              {(titleStart || lastWord) && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={inView ? { scaleX: 1 } : {}}
                  transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: 1, width: 60, marginBottom: 24, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }}
                />
              )}
              {description && (
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px,1.4vw,15.5px)', lineHeight: 1.82, color: DARK, maxWidth: 500, marginBottom: 28 }}
                >
                  {description}
                </motion.p>
              )}
              {stats.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.42 }}
                  style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'stretch' }}
                >
                  {stats.map((card, i) => (
                    <motion.div
                      key={`${card.label}-${i}`}
                      initial={{ opacity: 0, y: 14 }}
                      animate={inView ? { opacity: 1, y: 0 } : {}}
                      transition={{ duration: 0.45, delay: 0.48 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ y: -2, transition: { duration: 0.2 } }}
                      style={{
                        flex: '1 1 0',
                        minWidth: 'clamp(80px,22vw,140px)',
                        padding: '14px 16px',
                        borderRadius: 12,
                        background: `linear-gradient(145deg, ${WHITE} 0%, ${GREEN_SOFT} 100%)`,
                        border: `1px solid rgba(0,98,51,0.12)`,
                        boxShadow: '0 4px 14px rgba(0,98,51,0.06), 0 1px 3px rgba(0,0,0,0.04)',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: 2,
                          background: `linear-gradient(180deg, ${GREEN}, rgba(0,98,51,0.4))`,
                          borderRadius: '12px 0 0 12px',
                        }}
                      />
                      <div style={{ paddingLeft: 3 }}>
                        {loading && !previewMode ? (
                          <>
                            <div className="hero-skeleton" style={{ height: 20, width: '70%', marginBottom: 6 }} />
                            <div className="hero-skeleton" style={{ height: 10, width: '80%' }} />
                          </>
                        ) : (
                          <>
                            <div
                              style={{
                                fontFamily: "'DM Sans',sans-serif",
                                fontSize: 'clamp(1.35rem,2vw,1.75rem)',
                                fontWeight: 800,
                                letterSpacing: '-0.03em',
                                color: GREEN,
                                lineHeight: 1.1,
                                marginBottom: 2,
                              }}
                            >
                              {card.value}
                            </div>
                            <div
                              style={{
                                fontFamily: "'DM Sans',sans-serif",
                                fontSize: 11,
                                fontWeight: 600,
                                color: DARK,
                                opacity: 0.78,
                                letterSpacing: '-0.01em',
                              }}
                            >
                              {card.label}
                            </div>
                          </>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right,transparent,rgba(0,0,0,.07) 25%,rgba(0,0,0,.07) 75%,transparent)' }} />
      </section>
    </>
  );
}