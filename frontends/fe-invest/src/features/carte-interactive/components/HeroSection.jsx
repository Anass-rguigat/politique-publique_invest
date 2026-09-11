import { useScroll, useTransform, motion } from 'framer-motion';
import { fetchInfrastructureHero } from '../../../api/contentApi';
import { resolveFileUrl } from '../../../utils/fileUrl';
import { usePageHero } from '../../../hooks/usePageHero';
import { GREEN, WHITE } from './Constants';

const HERO_CSS = `
@keyframes ci2-scan { from { top: -2px; } to { top: calc(100% + 2px); } }
.ci2-scan { animation: ci2-scan 3.2s ease-in-out infinite; }

.ci2-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: 0.025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

.ci2-hero-section {
  position: relative;
  min-height: 520px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  overflow: hidden;
}

.ci2-hero-content {
  position: relative;
  z-index: 10;
  width: 100%;
  padding-top: clamp(7.5rem, 11vw, 9.75rem);
  padding-bottom: clamp(3rem, 6vw, 5rem);
  padding-left: clamp(1.25rem, 6vw, 4rem);
  padding-right: clamp(1.25rem, 6vw, 4rem);
  box-sizing: border-box;
}

.ci2-hero-content h1,
.ci2-hero-content p {
  color: #ffffff;
}

@media (max-width: 640px) {
  .ci2-hero-section { min-height: 75vw !important; }
  .ci2-hero-scroll-indicator { display: none !important; }
}

.cms-hero-preview-frame--infra .ci2-hero-section--preview {
  min-height: 420px;
}
.cms-hero-preview-frame--infra .ci2-hero-content {
  padding-top: clamp(2.5rem, 5vw, 4rem);
  padding-bottom: clamp(2rem, 4vw, 3rem);
}
`;

export default function HeroSection({ previewMode = false, previewData = null }) {
  const { scrollY } = useScroll();
  const imgY = useTransform(scrollY, [0, 600], [0, previewMode ? 0 : 90]);
  const { data: display } = usePageHero({
    previewMode,
    previewData,
    fetchFn: fetchInfrastructureHero,
  });
  const title = (display?.title || '').trim();
  const description = (display?.description || '').trim();
  const hasText = Boolean(title || description);
  const bgImage = display?.imageUrl
    ? resolveFileUrl(display.imageUrl)
    : resolveFileUrl('/api/portail/file/images/maroc.jpg');

  return (
    <>
      <style>{HERO_CSS}</style>
      <section
        className={`ci2-hero-section${previewMode ? ' ci2-hero-section--preview' : ''}`}
      >
        <motion.div
          style={{
            position: 'absolute',
            inset: '-10%',
            y: imgY,
            backgroundImage: bgImage ? `url(${bgImage})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            zIndex: 0,
          }}
        />

        <div style={{ position: 'absolute', inset: 0, background: 'rgba(5,12,22,0.42)', zIndex: 1 }} />
        <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(to right, rgba(5,12,22,0.35) 0%, transparent 55%)' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, zIndex: 10, background: 'linear-gradient(to right, transparent, rgba(0,98,51,0.7) 20%, rgba(0,98,51,0.35) 50%, rgba(0,98,51,0.7) 80%, transparent)' }} />
        <div className="ci2-noise" style={{ zIndex: 3 }} />

        <div className="ci2-hero-content">
          <motion.div
            style={{ position: 'relative', width: '100%' }}
            initial={hasText ? { opacity: 0, y: 32 } : false}
            animate={hasText ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{ maxWidth: 620 }}>
              {title ? (
                <motion.h1
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.82, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    fontFamily: "'DM Sans',sans-serif",
                    fontSize: 'clamp(1.5rem,5.5vw,3.6rem)',
                    fontWeight: 600,
                    lineHeight: 1.12,
                    letterSpacing: '-0.025em',
                    color: WHITE,
                    textShadow: '0 2px 24px rgba(0,0,0,0.2)',
                    margin: '0 0 10px',
                  }}
                >
                  {title}
                </motion.h1>
              ) : null}

              {title ? (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  style={{ height: 1, width: 60, marginBottom: 20, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }}
                />
              ) : null}

              {description ? (
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    fontFamily: "'DM Sans',sans-serif",
                    fontSize: 'clamp(12px,1.5vw,15.5px)',
                    lineHeight: 1.75,
                    color: 'rgba(255,255,255,0.88)',
                    maxWidth: 500,
                    margin: 0,
                    textShadow: '0 1px 4px rgba(0,0,0,0.12)',
                  }}
                >
                  {description}
                </motion.p>
              ) : null}
            </div>
          </motion.div>
        </div>

        {!previewMode ? (
          <div
            className="ci2-hero-scroll-indicator"
            style={{ position: 'absolute', right: 28, top: '50%', transform: 'translateY(-50%)', zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: 0.65 }}
          >
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: '0.38em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.75)', writingMode: 'vertical-lr' }}>Scroll</span>
            <div style={{ position: 'relative', width: 1, height: 52, overflow: 'hidden', background: 'linear-gradient(to bottom,transparent,rgba(0,136,68,0.4),transparent)' }}>
              <div className="ci2-scan" style={{ position: 'absolute', left: 0, right: 0, height: '40%', background: `linear-gradient(to bottom,${GREEN},rgba(0,136,68,0.5))` }} />
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
