import { useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { fetchEservicesHero } from '../../../api/contentApi';
import { usePageHero } from '../../../hooks/usePageHero';
import Kicker from './Kicker';
import { DARK, DARK_08, GREEN, WHITE } from './EServicesStyles';

export default function HeroSection({ previewMode = false, previewData = null }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const resolved = previewMode ? true : inView;
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 300], previewMode ? [1, 1] : [1, 0]);
  const yVal = useTransform(scrollY, [0, 300], previewMode ? [0, 0] : [0, -20]);
  const { data: display } = usePageHero({
    previewMode,
    previewData,
    fetchFn: fetchEservicesHero,
  });
  const kicker = (display?.kicker || '').trim();
  const title = (display?.title || '').trim();
  const accent = (display?.accent || '').trim();
  const description = (display?.description || '').trim();

  return (
    <section
      ref={ref}
      className={previewMode ? 'es2-hero-section--preview' : undefined}
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: WHITE,
        minHeight: 'clamp(320px,38vh,480px)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        paddingTop: 'clamp(7.5rem,11vw,9.5rem)',
        paddingBottom: 'clamp(3rem,6vw,5rem)',
      }}
    >
      <div className="es2-noise" />
      <div style={{ position: 'absolute', top: '-5%', right: '-5%', width: '42%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.04) 0%,transparent 68%)', filter: 'blur(40px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: `linear-gradient(to right,transparent,${DARK_08} 25%,${DARK_08} 75%,transparent)` }} />

      <motion.div style={{ opacity, y: yVal, position: 'relative', zIndex: 1 }}>
        <div className="es2-hero-inner" style={{ maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
          <div style={{ maxWidth: 660 }}>
            {kicker ? (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={resolved ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.55 }}
              >
                <Kicker>{kicker}</Kicker>
              </motion.div>
            ) : null}

            {(title || accent) ? (
              <motion.h1
                className="es2-hero-title"
                initial={{ opacity: 0, y: 28 }}
                animate={resolved ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.82, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: 'clamp(1.9rem,4.2vw,3.6rem)',
                  fontWeight: 700,
                  lineHeight: 1.1,
                  letterSpacing: '-0.025em',
                  color: DARK,
                  margin: '0 0 6px',
                }}
              >
                {title}{accent ? <> <span style={{ color: GREEN }}>{accent}</span></> : null}
              </motion.h1>
            ) : null}

            {(title || accent) ? (
              <motion.div
                initial={{ scaleX: 0 }}
                animate={resolved ? { scaleX: 1 } : {}}
                transition={{ duration: 0.55, delay: 0.26 }}
                style={{ height: 1, width: 60, margin: '18px 0 22px', background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }}
              />
            ) : null}

            {description ? (
              <motion.p
                className="es2-hero-sub"
                initial={{ opacity: 0, y: 12 }}
                animate={resolved ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.34 }}
                style={{
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: 'clamp(13px,1.4vw,15.5px)',
                  lineHeight: 1.82,
                  color: DARK,
                  maxWidth: 500,
                  margin: '0 0 34px',
                  textAlign: 'left',
                  wordSpacing: 'normal',
                  textJustify: 'auto',
                }}
              >
                {description}
              </motion.p>
            ) : null}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
