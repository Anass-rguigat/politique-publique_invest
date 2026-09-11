import { motion } from 'framer-motion';
import { fetchReglementationHero } from '../../../api/contentApi';
import { usePageHero } from '../../../hooks/usePageHero';
import Kicker from './Kicker';
import { GREEN, DARK } from './ReglementationsConstants';

export default function HeroSection({
  heroRef,
  heroIn,
  children,
  previewMode = false,
  previewData = null,
}) {
  const resolved = previewMode ? true : heroIn;
  const { data: display } = usePageHero({
    previewMode,
    previewData,
    fetchFn: fetchReglementationHero,
  });
  const kicker = (display?.kicker || '').trim();
  const title = (display?.title || '').trim();
  const accent = (display?.accent || '').trim();
  const description = (display?.description || '').trim();

  return (
    <section
      ref={heroRef}
      className={previewMode ? 'rgl-hero-section--preview' : undefined}
      style={{
        background: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
        padding: 'clamp(7.5rem,11vw,9.5rem) 0 clamp(3.5rem,6vw,6rem)',
      }}
    >
      <div className="rgl-noise" />
      <div style={{ position: 'absolute', top: -120, right: -120, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.04) 0%,transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1360px', margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        <div style={{ maxWidth: 760 }}>
          {kicker ? <Kicker text={kicker} inView={resolved} /> : null}

          {(title || accent) ? (
            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={resolved ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.85, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(1.8rem,5vw,3.8rem)',
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
                color: DARK,
                margin: '0 0 clamp(14px,2vw,20px)',
              }}
            >
              {title}{title && accent ? ' ' : ''}
              {accent ? <span style={{ color: GREEN }}>{accent}</span> : null}
            </motion.h1>
          ) : null}

          {description ? (
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={resolved ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(13px,1.4vw,16px)',
                fontWeight: 400,
                lineHeight: 1.8,
                color: 'rgba(15,23,42,0.9)',
                maxWidth: 600,
                textAlign: 'left',
                textWrap: 'pretty',
                margin: 0,
              }}
            >
              {description}
            </motion.p>
          ) : null}

          {(title || accent) ? (
            <motion.div
              initial={{ scaleX: 0 }}
              animate={resolved ? { scaleX: 1 } : {}}
              transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ height: 1, width: 52, marginTop: 'clamp(16px,2.5vw,24px)', background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }}
            />
          ) : null}
        </div>

        {children}
      </div>
    </section>
  );
}
