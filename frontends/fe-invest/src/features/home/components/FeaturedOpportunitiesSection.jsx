import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { fetchDestinationLandingPage } from '../../../api/contentApi';

const GREEN = '#006233';
const DARK  = '#0f172a';
const EASE  = { smooth: [0.22, 1, 0.36, 1], out: [0.16, 1, 0.3, 1] };
const HOVER_DELAY_MS = 180;

function padNum(i) {
  const n = i + 1;
  return n < 10 ? `0${n}` : String(n);
}

const FRONT_GRADIENTS = [
  'linear-gradient(148deg, #000e06 0%, #001508 25%, #001e0d 55%, #002a12 100%)',
  'linear-gradient(148deg, #001a0b 0%, #002614 28%, #003520 58%, #004428 100%)',
  'linear-gradient(148deg, #002c14 0%, #003d1e 28%, #00502a 58%, #006236 100%)',
  'linear-gradient(148deg, #00411e 0%, #005828 28%, #006e34 58%, #008040 100%)',
];
const BACK_GRADIENTS = [
  'linear-gradient(148deg, #001208 0%, #001c0e 25%, #002816 55%, #003620 100%)',
  'linear-gradient(148deg, #002010 0%, #002e1a 28%, #003e24 58%, #004e2e 100%)',
  'linear-gradient(148deg, #003418 0%, #004824 28%, #005e30 58%, #007040 100%)',
  'linear-gradient(148deg, #004c24 0%, #006430 28%, #007a3c 58%, #009048 100%)',
];
const GLOW = [
  'rgba(0, 80, 35, 0.28)',
  'rgba(0, 110, 48, 0.28)',
  'rgba(0, 145, 60, 0.28)',
  'rgba(0, 180, 75, 0.30)',
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes fop-scan {
  from { top: -2px; } to { top: calc(100% + 2px); }
}
.fop-scan { animation: fop-scan 3.2s ease-in-out infinite; }

@keyframes fop-shimmer-move {
  0%   { transform: translateX(-100%) skewX(-15deg); }
  100% { transform: translateX(320%) skewX(-15deg); }
}

@keyframes fop-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(0,98,51,0.5); }
  70%  { box-shadow: 0 0 0 7px rgba(0,98,51,0); }
  100% { box-shadow: 0 0 0 0 rgba(0,98,51,0); }
}
.fop-pulse { animation: fop-pulse 2.4s ease-out infinite; }

.fop-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: .025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

@keyframes skeleton-shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}

.fop-skeleton {
  background: linear-gradient(
    90deg,
    rgba(0,0,0,0.06) 0%,
    rgba(0,0,0,0.12) 50%,
    rgba(0,0,0,0.06) 100%
  );
  background-size: 1000px 100%;
  animation: skeleton-shimmer 2.2s infinite;
  border-radius: 12px;
}

.fop-card-shell {
  perspective: 1300px;
  cursor: pointer;
  outline: none;
  background: transparent;
  padding: 0;
  border: none;
  transition: transform 0.42s cubic-bezier(0.22,1,0.36,1);
  display: flex;
  flex-direction: column;
}
@media (hover: hover) and (pointer: fine) {
  .fop-card-shell:hover {
    transform: translateY(-6px);
  }
}
.fop-card-shell:focus-visible { outline: 2px solid #006233; outline-offset: 4px; border-radius: 22px; }
@media (prefers-reduced-motion: reduce) { .fop-card-shell:hover { transform: none; } }

.fop-card-inner {
  position: relative; 
  width: 100%; 
  flex: 1;
  transform-style: preserve-3d;
  transition: transform 0.64s cubic-bezier(0.22,1,0.36,1);
  border-radius: 22px;
  background: transparent;
  display: flex;
  flex-direction: column;
  min-height: clamp(280px, 40vw, auto);
}
.fop-card-shell.flipped .fop-card-inner { transform: rotateY(180deg); }

.fop-face {
  position: absolute; 
  inset: 0; 
  border-radius: 22px;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  box-shadow: 0 8px 28px -10px rgba(0,20,10,0.3);
}
.fop-face-back { 
  transform: rotateY(180deg);
  position: static;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: stretch;
  box-shadow: 0 8px 28px -10px rgba(0,20,10,0.25);
}

.fop-shimmer { 
  position: absolute; 
  inset: 0; 
  pointer-events: none; 
  z-index: 3; 
  overflow: hidden; 
}
.fop-shimmer::after {
  content: ''; 
  position: absolute; 
  top: 0; 
  bottom: 0; 
  width: 40%;
  background: linear-gradient(to right, transparent, rgba(255,255,255,0.07), transparent);
  transform: translateX(-100%) skewX(-15deg);
}

.fop-card-noise {
  position: absolute; 
  inset: 0; 
  pointer-events: none; 
  z-index: 2; 
  opacity: .05;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 96px; 
  border-radius: 20px;
}

.fop-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: clamp(16px, 2vw, 26px);
  align-items: stretch;
  background: transparent;
  grid-auto-rows: 1fr;
}
@media (max-width: 960px)  { .fop-grid { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 520px)  { .fop-grid { grid-template-columns: 1fr; gap: 18px; } }
`;

function FlipCard({ opp, index }) {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [flipped, setFlipped] = useState(isMobile);
  const timerRef = useRef(null);
  const gi = index % FRONT_GRADIENTS.length;

  useEffect(() => {
    const handleResize = () => {
      const newIsMobile = window.innerWidth < 768;
      setIsMobile(newIsMobile);
      setFlipped(newIsMobile);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const enter = useCallback(() => {
    if (isMobile) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFlipped(true), HOVER_DELAY_MS);
  }, [isMobile]);
  
  const leave = useCallback(() => {
    if (isMobile) return;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFlipped(false), HOVER_DELAY_MS);
  }, [isMobile]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label={opp.title}
      className={`fop-card-shell${flipped ? ' flipped' : ''}`}
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: index * 0.09, ease: EASE.out }}
      onMouseEnter={enter} 
      onMouseLeave={leave}
      onFocus={enter} 
      onBlur={leave}
      onKeyDown={(e) => { 
        if (!isMobile && (e.key === 'Enter' || e.key === ' ')) { 
          e.preventDefault(); 
          setFlipped(f => !f); 
        } 
      }}
    >
      <div className="fop-card-inner">
        {!isMobile && (
          <div className="fop-face" style={{ background: FRONT_GRADIENTS[gi] }}>
            <div className="fop-card-noise" />
            <div className="fop-shimmer" />
            <div style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: '50%', background: `radial-gradient(circle, ${GLOW[gi]} 0%, transparent 68%)`, pointerEvents: 'none', zIndex: 1 }} />
            <div style={{ position: 'absolute', bottom: -30, left: -30, width: 110, height: 110, borderRadius: '50%', background: `radial-gradient(circle, ${GLOW[gi]} 0%, transparent 70%)`, opacity: 0.5, pointerEvents: 'none', zIndex: 1 }} />
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.13), transparent)', zIndex: 3 }} />
            <div style={{ position: 'relative', zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '32px 26px', textAlign: 'center' }}>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.32)', display: 'block', marginBottom: 18 }}>
                {opp.num}
              </span>
              <div style={{ position: 'relative', width: 28, height: 1, overflow: 'hidden', marginBottom: 20, flexShrink: 0 }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.28))' }} />
                <div className="fop-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.65), transparent)' }} />
              </div>
              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(0.9rem,1.1vw,1.1rem)', fontWeight: 600, lineHeight: 1.3, letterSpacing: '-0.02em', color: '#ffffff', margin: '0 0 24px' }}>
                {opp.title}
              </h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: 0.5 }}>
                <span style={{ width: 8, height: 1, background: 'linear-gradient(to right, rgba(255,255,255,0.35), transparent)' }} />
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 7.5, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)' }}>
                  Survolez pour découvrir
                </span>
                <span style={{ width: 8, height: 1, background: 'linear-gradient(to left, rgba(255,255,255,0.35), transparent)' }} />
              </div>
            </div>
          </div>
        )}

        <div className="fop-face fop-face-back" style={{ background: BACK_GRADIENTS[gi] }}>
          <div className="fop-card-noise" />
          <div style={{ position: 'absolute', bottom: -36, right: -36, width: 180, height: 180, borderRadius: '50%', background: `radial-gradient(circle, ${GLOW[gi]} 0%, transparent 68%)`, pointerEvents: 'none', zIndex: 1 }} />
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.14), transparent)', zIndex: 3 }} />
          <div style={{ position: 'relative', zIndex: 4, display: 'flex', flexDirection: 'column', height: '100%', padding: 'clamp(20px, 2.5vw, 26px) clamp(18px, 2vw, 24px)' }}>
            <div style={{ marginBottom: 'clamp(12px, 1.5vw, 16px)' }}>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(8px, 1vw, 9px)', fontWeight: 700, letterSpacing: '0.26em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.32)', display: 'block', marginBottom: 8 }}>
                {opp.num}
              </span>
              <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(0.9rem, 1.1vw, 1.05rem)', fontWeight: 600, lineHeight: 1.3, letterSpacing: '-0.02em', color: '#ffffff', margin: 0 }}>
                {opp.title}
              </h3>
            </div>
            <div style={{ height: 1, marginBottom: 'clamp(12px, 1.5vw, 16px)', background: 'linear-gradient(to right, rgba(255,255,255,0.16), rgba(255,255,255,0.05), transparent)' }} />
            <p style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: 'clamp(11px, 1vw, 12px)',
              fontWeight: 400,
              lineHeight: 1.7,
              color: 'rgba(255,255,255,0.78)',
              margin: 0,
              flex: 1,
              minHeight: 0,
              textAlign: 'justify',
              textWrap: 'pretty',
              overflowWrap: 'anywhere',
              hyphens: 'auto',
              display: '-webkit-box',
              WebkitLineClamp: 7,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}>
              {opp.description}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function SkeletonCard({ index }) {
  const gi = index % FRONT_GRADIENTS.length;
  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: index * 0.09, ease: EASE.out }}
      style={{
        borderRadius: 22,
        background: BACK_GRADIENTS[gi],
        display: 'flex',
        flexDirection: 'column',
        minHeight: 'clamp(280px, 40vw, 320px)',
        boxShadow: '0 8px 28px -10px rgba(0,20,10,0.3)',
        padding: 'clamp(20px, 2.5vw, 26px) clamp(18px, 2vw, 24px)',
      }}
    >
      <div className="fop-skeleton" style={{ height: 10, width: 60, marginBottom: 12 }} />
      <div className="fop-skeleton" style={{ height: 20, width: '85%', marginBottom: 18 }} />
      <div style={{ height: 1, marginBottom: 16, background: 'linear-gradient(to right, rgba(255,255,255,0.16), rgba(255,255,255,0.05), transparent)' }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="fop-skeleton" style={{ height: 12, width: '100%' }} />
        <div className="fop-skeleton" style={{ height: 12, width: '95%' }} />
        <div className="fop-skeleton" style={{ height: 12, width: '88%' }} />
        <div className="fop-skeleton" style={{ height: 12, width: '70%' }} />
      </div>
    </motion.div>
  );
}

export default function FeaturedOpportunitiesSection({ previewMode = false, previewData = null }) {
  const sectionRef = useRef(null);
  const headerRef  = useRef(null);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(!previewMode);
  const inView = useInView(sectionRef, { once: true, margin: '-80px' });
  const hdrIn  = useInView(headerRef,  { once: true, margin: '-60px' });
  const sectionInView = previewMode ? true : inView;
  const headerInView = previewMode ? true : hdrIn;

  useEffect(() => {
    if (previewMode) return undefined;
    if (!inView) return undefined;
    let cancelled = false;
    setLoading(true);
    fetchDestinationLandingPage()
      .then((list) => {
        if (!cancelled) {
          setDestinations(
            (list || []).map((d, i) => ({
              id: d.id,
              num: padNum(i),
              title: d.title,
              description: d.description,
            }))
          );
        }
      })
      .catch(() => {
        if (!cancelled) setDestinations([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [inView, previewMode]);

  const previewDestinations = useMemo(
    () =>
      (previewData || []).map((d, i) => ({
        id: d.id || `preview-${i}`,
        num: padNum(i),
        title: d.title || '',
        description: d.description || '',
      })),
    [previewData],
  );

  const opportunities = previewMode ? previewDestinations : destinations;
  const showLoading = previewMode ? false : loading;

  return (
    <>
      <style>{CSS}</style>

      <section
        ref={sectionRef}
        id={previewMode ? undefined : 'opportunities'}
        className={previewMode ? 'fop-section--preview' : undefined}
        style={{
          background: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
          paddingTop:    'clamp(5rem, 9vw, 7rem)',
          paddingBottom: 'clamp(3rem, 5vw, 5rem)',
        }}
      >
        <div className="fop-noise" />
        <div style={{ position: 'absolute', top: -100, right: -100, width: 480, height: 480, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,98,51,0.04) 0%, transparent 62%)', pointerEvents: 'none', zIndex: 0 }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(0,98,51,0.03) 0%, transparent 70%)', pointerEvents: 'none', zIndex: 0 }} />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem, 5vw, 3.5rem)' }}>
          <div
            ref={headerRef}
            style={{
              marginBottom: 'clamp(2.5rem, 5vw, 4rem)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 20,
            }}
          >
            <div>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={headerInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.55, ease: EASE.smooth }}
                style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}
              >
                <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, transparent, rgba(0,98,51,0.32))' }} />
                  <div className="fop-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: `linear-gradient(to right, transparent, ${GREEN}, transparent)` }} />
                </div>
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(0.6rem, 1.5vw, 0.7rem)', fontWeight: 600, letterSpacing: '0.2em', textTransform: 'uppercase', color: DARK, whiteSpace: 'nowrap' }}>
                  POURQUOI INVESTIR AU MAROC
                </span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 22 }}
                animate={headerInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.78, delay: 0.08, ease: EASE.out }}
                style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.3rem, 3.2vw, 2.5rem)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.02em', color: DARK, margin: 0 }}
              >
                Une destination{' '}
                <span style={{ color: GREEN }}>d'excellence</span>
              </motion.h2>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={headerInView ? { scaleX: 1 } : {}}
                transition={{ duration: 0.55, delay: 0.26, ease: EASE.smooth }}
                style={{ height: 1, width: 52, marginTop: 18, background: `linear-gradient(to right, ${GREEN}, transparent)`, transformOrigin: 'left' }}
              />
            </div>
          </div>

          <motion.div
            className="fop-grid"
            initial={{ opacity: 0, y: 36 }}
            animate={sectionInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.2, ease: EASE.out }}
          >
            {showLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} index={i} />
              ))
            ) : opportunities.length === 0 ? (
              <div
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '3rem 1rem',
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: 15,
                  color: '#64748b',
                }}
              >
                Aucune destination pour le moment.
              </div>
            ) : (
              opportunities.map((opp, i) => (
                <FlipCard key={opp.id} opp={opp} index={i} />
              ))
            )}
          </motion.div>
        </div>
      </section>
    </>
  );
}