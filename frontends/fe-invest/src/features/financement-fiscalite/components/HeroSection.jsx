import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { fetchFinancementHero } from '../../../api/contentApi';
import { usePageHero } from '../../../hooks/usePageHero';

const G = '#006233';
const DARK = '#0f172a';
const HERO_CARD_GRADIENTS = [
  'linear-gradient(148deg, #000e06 0%, #001508 25%, #001e0d 55%, #002a12 100%)',
  'linear-gradient(148deg, #001a0b 0%, #002614 28%, #003520 58%, #004428 100%)',
  'linear-gradient(148deg, #002c14 0%, #003d1e 28%, #00502a 58%, #006236 100%)',
];
const HERO_CARD_GLOW = [
  'rgba(0, 80, 35, 0.28)',
  'rgba(0, 110, 48, 0.28)',
  'rgba(0, 145, 60, 0.28)',
];
function Kicker({ label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}>
      <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,.32))' }} />
        <div className="ff-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: `linear-gradient(to right,transparent,${G},transparent)` }} />
      </div>
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '.32em', textTransform: 'uppercase', color: DARK }}>{label}</span>
    </div>
  );
}

export default function HeroSection({
  heroRef,
  heroIn,
  go = () => {},
  previewMode = false,
  previewData = null,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const resolved = previewMode ? true : (heroIn ?? inView);
  const { data: display } = usePageHero({
    previewMode,
    previewData,
    fetchFn: fetchFinancementHero,
  });
  const title = (display?.title || '').trim();
  const accent = (display?.accent || '').trim();
  const description = (display?.description || '').trim();
  const cards = Array.isArray(display?.cards) ? display.cards : [];
  const kicker = (display?.kicker || '').trim();
  // Legacy: titles that still end with "Fiscalité" without a dedicated accent field
  const titleParts = !accent && title ? title.split(/\s+Fiscalité\s*$/i) : null;
  const legacyMain = titleParts?.[0]?.trim() || title;
  const legacyGreen = Boolean(titleParts && /fiscalité/i.test(title));

  return (
    <section
      ref={heroRef || ref}
      className={previewMode ? 'ff-hero-section--preview' : undefined}
      style={{ padding: 'clamp(7.5rem,11vw,9.5rem) 0 clamp(3.5rem,5vw,5rem)', position: 'relative' }}
    >
      <style>{`
        .ff-hcard:hover .ff-hcard-arrow{color:rgba(255,255,255,1) !important}
        .hero-cards-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          max-width: 720px;
          width: 100%;
        }
        @media (max-width: 640px) {
          .hero-cards-grid {
            grid-template-columns: 1fr;
            max-width: 100%;
          }
        }
        @media (min-width: 641px) and (max-width: 900px) {
          .hero-cards-grid {
            grid-template-columns: repeat(2, 1fr);
            max-width: 100%;
          }
        }
      `}</style>
      {kicker ? (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={resolved ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
          <Kicker label={kicker} />
        </motion.div>
      ) : null}
      {(title || accent) ? (
        <motion.h1 initial={{ opacity: 0, y: 22 }} animate={resolved ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.78, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2.4rem,5vw,4.2rem)', fontWeight: 600, lineHeight: 1.1, letterSpacing: '-.025em', color: DARK, margin: '0 0 12px' }}>
          {accent ? (
            <>
              {title}
              {title ? ' ' : ''}
              <span style={{ color: G }}>{accent}</span>
            </>
          ) : legacyGreen ? (
            <>{legacyMain} <span style={{ color: G }}>Fiscalité</span></>
          ) : (
            title
          )}
        </motion.h1>
      ) : null}
      {(title || accent) ? (
        <motion.div initial={{ scaleX: 0 }} animate={resolved ? { scaleX: 1 } : {}} transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: 1, width: 52, marginBottom: 20, background: `linear-gradient(to right,${G},transparent)`, transformOrigin: 'left' }} />
      ) : null}
      {description ? (
        <motion.p initial={{ opacity: 0 }} animate={resolved ? { opacity: 1 } : {}} transition={{ duration: 0.5, delay: 0.2 }}
          style={{
            fontSize: 16,
            fontWeight: 400,
            lineHeight: 1.8,
            color: DARK,
            maxWidth: 600,
            marginBottom: 'clamp(2.5rem,4vw,4rem)',
            textAlign: 'left',
            textWrap: 'pretty',
            opacity: 0.9
          }}>
          {description}
        </motion.p>
      ) : null}
      {cards.length > 0 ? (
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <div className="hero-cards-grid">
            {cards.slice(0, 3).map((c, i) => {
              const gi = i % HERO_CARD_GRADIENTS.length;
              return (
                <motion.div
                  key={c.id || `s${i + 2}`}
                  initial={{ opacity: 0, y: 22 }}
                  animate={resolved ? { opacity: 1, y: 0 } : {}}
                  whileHover={previewMode ? undefined : { y: -5, transition: { duration: 0.2 } }}
                  transition={{ duration: 0.6, delay: 0.28 + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
                  className="ff-hcard"
                  onClick={previewMode ? undefined : () => go(c.id)}
                  style={{ background: HERO_CARD_GRADIENTS[gi], padding: 0, borderRadius: 16, cursor: previewMode ? 'default' : 'pointer', overflow: 'hidden', position: 'relative' }}
                >
                  <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: `radial-gradient(circle, ${HERO_CARD_GLOW[gi]} 0%, transparent 68%)`, pointerEvents: 'none', zIndex: 1 }} />
                  <div style={{ position: 'absolute', bottom: -20, left: -20, width: 80, height: 80, borderRadius: '50%', background: `radial-gradient(circle, ${HERO_CARD_GLOW[gi]} 0%, transparent 70%)`, opacity: 0.5, pointerEvents: 'none', zIndex: 1 }} />
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.13), transparent)', zIndex: 3 }} />
                  <div style={{ position: 'relative', zIndex: 4, padding: '14px 16px 16px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 6 }}>
                      <ArrowUpRight size={12} style={{ color: 'rgba(255,255,255,0.75)', transition: 'color .2s' }} className="ff-hcard-arrow" />
                    </div>
                    <div style={{ width: 24, height: 2, borderRadius: 1, background: 'linear-gradient(90deg, rgba(255,255,255,0.5), transparent)', marginBottom: 6 }} />
                    <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.25rem, 2.2vw, 1.5rem)', fontWeight: 700, color: '#ffffff', lineHeight: 1, margin: 0, letterSpacing: '-.03em', fontVariantNumeric: 'tabular-nums', textShadow: '0 1px 12px rgba(0,0,0,0.2)' }}>
                      {c.value || '—'}
                    </p>
                    <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: '.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.82)', lineHeight: 1.4, marginTop: 4, marginBottom: 0, maxWidth: '95%' }}>
                      {c.label}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
