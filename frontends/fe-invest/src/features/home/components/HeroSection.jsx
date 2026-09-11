import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import heroVideoUrl from '../../../data/constants/heroVideoUrl';
import { fetchHeroSectionLandingPage } from '../../../api/contentApi';
import { usePortailRefresh } from '../../../hooks/usePortailRefresh';

/* ─────────────────────────────────────────────────────────────
   RESPONSIVE-FIRST IMPROVEMENTS:
   • Fully responsive design with mobile-first approach
   • Stats stack vertically on mobile, one line on larger screens
   • Only existing colors: #006233 (GREEN), white, grays
   • Flexible typography using clamp()
   • Adaptive spacing and padding
   • Touch-friendly controls on mobile
   • Optimized for all screen sizes (mobile, tablet, desktop)
   • TITLE DESIGN IMPROVED: Better typography, stronger presence, enhanced shadows
───────────────────────────────────────────────────────────── */

const GREEN = '#006233';

function StatPill({ val, label, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center gap-0.5 sm:gap-1 w-full sm:w-auto"
    >
      <span
  style={{
    fontFamily: "'DM Sans', sans-serif",
    fontSize: 'clamp(1rem, 4vw, 1.1rem)',
    fontWeight: 600,
    lineHeight: 1,
    color: '#ffffff',
    filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.6))',
  }}
>
  {val}
</span>
      
      <span style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 'clamp(0.55rem, 2vw, 0.6rem)',
        fontWeight: 500,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.7)',
        textShadow: '0 1px 2px rgba(0,0,0,0.25)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        maxWidth: '100%',
      }}>
        {label}
      </span>
    </motion.div>
  );
}

function VBtn({ onClick, label, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-full focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all duration-200 active:scale-95"
      style={{ 
        background: 'rgba(5,12,22,0.6)', 
        border: '1px solid rgba(255,255,255,0.1)', 
        backdropFilter: 'blur(8px)', 
        color: 'rgba(255,255,255,0.4)' 
      }}
      onMouseEnter={e => {
        const el = e.currentTarget;
        el.style.borderColor = 'rgba(0,98,51,0.45)';
        el.style.color = GREEN;
        el.style.background = 'rgba(0,98,51,0.06)';
      }}
      onMouseLeave={e => {
        const el = e.currentTarget;
        el.style.borderColor = 'rgba(255,255,255,0.1)';
        el.style.color = 'rgba(255,255,255,0.4)';
        el.style.background = 'rgba(5,12,22,0.6)';
      }}
    >
      {children}
    </button>
  );
}

export default function HeroSection({ previewData = null, previewMode = false }) {
  const videoRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [heroData, setHeroData] = useState(previewMode && previewData ? previewData : null);

  const { scrollY }      = useScroll();
  const videoY           = useTransform(scrollY, [0, 700], [0, previewMode ? 0 : 80]);
  const contentOpacity   = useTransform(scrollY, [0, 300], previewMode ? [1, 1] : [1, 0]);
  const contentY         = useTransform(scrollY, [0, 300], previewMode ? [0, 0] : [0, -30]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current; if (!v) return;
    playing ? v.pause() : v.play().catch(() => {});
    setPlaying(p => !p);
  }, [playing]);

  const toggleMute = useCallback(() => {
    const v = videoRef.current; if (!v) return;
    v.muted = !muted;
    setMuted(m => !m);
  }, [muted]);

  useEffect(() => {
    const v = videoRef.current; if (!v) return;
    const h = () => setPlaying(false);
    v.addEventListener('ended', h);
    return () => v.removeEventListener('ended', h);
  }, []);

  useEffect(() => {
    if (previewMode) return undefined;
    let cancelled = false;
    fetchHeroSectionLandingPage()
      .then((data) => { if (!cancelled) setHeroData(data); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [previewMode]);

  usePortailRefresh(() => {
    if (previewMode) return;
    fetchHeroSectionLandingPage()
      .then((data) => setHeroData(data))
      .catch(() => {});
  });

  const displayData = previewMode ? previewData : heroData;
  const title = displayData?.title?.trim() ?? '';
  const mainTitle = displayData?.mainTitle?.trim() ?? '';
  const description = displayData?.description?.trim() ?? '';
  const stats = displayData?.stats?.length ? displayData.stats.map((s) => ({ val: s.value, label: s.label })) : [];
  const hasContent = previewMode || title || mainTitle || description || stats.length > 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

        /* Morocco word shimmer */
        @keyframes title-shimmer {
          0%   { background-position: 0% center;   }
          100% { background-position: 300% center; }
        }
        .hero-green-shimmer {
          background: linear-gradient(
            110deg,
            #004d20 0%,
            #006233 18%,
            #00a050 35%,
            #008844 50%,
            #006233 68%,
            #00b859 82%,
            #004d20 100%
          );
          background-size: 300% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: title-shimmer 9s linear infinite;
        }

        /* Scroll line sweep */
        @keyframes line-sweep {
          0%   { top: -100%; }
          100% { top: 200%;  }
        }
        .scroll-sweep { animation: line-sweep 2s linear infinite; }

        /* Video reveal */
        .hero-video { transition: opacity 1.4s ease; }

        /* Responsive container */
        .hero-section {
          min-height: 100svh;
          background: var(--theme-bg-hero, #0a0f1a);
        }
        .hero-section--preview {
          min-height: 100%;
          height: 100%;
        }

        /* Mobile first: default responsive */
        .hero-content {
          padding: clamp(1.5rem, 4vw, 4rem);
        }

        /* Tablet and up */
        @media (min-width: 640px) {
          .hero-content {
            padding: clamp(2rem, 5vw, 5.5rem);
          }
        }

        /* Desktop */
        @media (min-width: 1024px) {
          .hero-content {
            padding: clamp(3rem, 6vw, 6rem);
          }
        }

        /* Stats container - vertical on mobile, horizontal on larger screens */
        .stats-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: clamp(0.75rem, 2vw, 1rem);
          width: 100%;
          max-width: 300px;
          margin: 0 auto;
        }

        @media (min-width: 480px) {
          .stats-container {
            max-width: 350px;
          }
        }

        @media (min-width: 640px) {
          .stats-container {
            flex-direction: row;
            flex-wrap: wrap;
            max-width: 100%;
            gap: clamp(1rem, 3vw, 2rem);
          }
        }

        /* Scroll indicator hidden on very small screens */
        @media (max-width: 640px) {
          .scroll-indicator {
            display: none !important;
          }
        }
      `}</style>

      <section
        id={previewMode ? undefined : "hero"}
        aria-label="Hero — Invest in Morocco"
        className={`relative w-full flex flex-col overflow-hidden hero-section${previewMode ? " hero-section--preview" : ""}`}
      >

        {/* ══════════ VIDEO ══════════ */}
        <motion.div className="absolute inset-0 pointer-events-none" style={{ y: videoY }}>
          {!failed ? (
            <video
              ref={videoRef}
              autoPlay muted loop playsInline
              preload="auto"
              src={heroVideoUrl}
              onError={() => setFailed(true)}
              aria-hidden="true"
              className="hero-video absolute inset-0 w-full h-full object-cover"
              style={{ opacity: 1 }}
            />
          ) : (
            <div className="absolute inset-0" style={{
              background: `
                radial-gradient(ellipse 65% 60% at 72% 38%, rgba(110,70,8,0.48) 0%, transparent 60%),
                radial-gradient(ellipse 55% 70% at 8% 78%,  rgba(5,16,50,0.6)   0%, transparent 55%),
                var(--theme-bg)
              `,
            }} />
          )}
        </motion.div>

        {/* ══════════ OVERLAYS ══════════ */}

        {/* Full-screen overlay for text readability */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            zIndex: 2,
            background: 'rgba(5,12,22,0.58)',
          }}
        />

        {/* Navbar top fade */}
        <div aria-hidden className="absolute inset-x-0 top-0 pointer-events-none" style={{
          zIndex: 3,
          height: 'clamp(60px, 12vh, 100px)',
          background: `linear-gradient(to bottom, rgba(5,12,22,0.5) 0%, transparent 100%)`,
        }} />

        {/* ══════════ MAIN CONTENT ══════════ */}
        {hasContent && (
          <motion.div
            className="relative flex-1 flex flex-col justify-center items-center text-center hero-content"
            style={{
              zIndex: 10,
              opacity: contentOpacity,
              y: contentY,
            }}
          >
            {(title || mainTitle) && (
              <div className="w-full flex justify-center mb-3 sm:mb-4 md:mb-6">
                <motion.h1
                  initial={{ opacity: 0, y: 36 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full px-2"
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 'clamp(1.5rem, 5vw, 4rem)',
                    fontWeight: 600,
                    lineHeight: 1.2,
                    letterSpacing: '-0.01em',
                    color: '#ffffff',
                    textShadow: '0 4px 12px rgba(0,0,0,0.4)',
                  }}
                >
                  {title}{title && mainTitle ? ' ' : ''}
                  {mainTitle && (
                    <span
                      className="hero-green-shimmer block sm:inline"
                      style={{
                        fontWeight: 700,
                        letterSpacing: '-0.01em',
                        filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.4))',
                      }}
                    >
                      {mainTitle}
                    </span>
                  )}
                </motion.h1>
              </div>
            )}

            {(description || stats.length > 0) && (
              <div className="w-full max-w-full flex flex-col items-center">
                {(title || mainTitle) && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.65, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="mx-auto mb-3 sm:mb-4"
                    style={{
                      height: 1,
                      width: 'clamp(40px, 8vw, 80px)',
                      background: `linear-gradient(to right, transparent, ${GREEN} 50%, transparent)`,
                      transformOrigin: 'center',
                    }}
                    aria-hidden
                  />
                )}

                {description && (
                  <motion.p
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="mx-auto px-2 sm:px-4 mb-4 sm:mb-6"
                    style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontSize: 'clamp(0.8rem, 2.5vw, 1rem)',
                      fontWeight: 400,
                      lineHeight: 1.7,
                      color: 'rgba(255,255,255,0.95)',
                      letterSpacing: '0.01em',
                      maxWidth: '100%',
                      textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                    }}
                  >
                    {description}
                  </motion.p>
                )}

                {stats.length > 0 && (
                  <div className="stats-container">
                    {stats.map((s, i) => (
                      <StatPill key={`${s.label}-${i}`} val={s.val} label={s.label} delay={0.72 + i * 0.07} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* ══════════ VIDEO CONTROLS ══════════ */}
        {!previewMode && (
        <AnimatePresence>
          {!failed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: 1.5 }}
              className="absolute flex items-center gap-1.5 sm:gap-2.5"
              style={{
                zIndex: 20,
                bottom: 'clamp(0.75rem, 4vw, 2.2rem)',
                left: 'clamp(0.75rem, 5vw, 5.5rem)',
              }}
            >
              <VBtn onClick={togglePlay} label={playing ? 'Pause' : 'Play'}>
                {playing
                  ? <><Pause className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /><span className="hidden sm:inline" style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Pause</span></>
                  : <><Play  className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /><span className="hidden sm:inline" style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase' }}>Play</span></>
                }
              </VBtn>
              <VBtn onClick={toggleMute} label={muted ? 'Unmute' : 'Mute'}>
                {muted
                  ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                }
              </VBtn>
            </motion.div>
          )}
        </AnimatePresence>
        )}

        {/* ══════════ SCROLL INDICATOR ══════════ */}
        {!previewMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.6 }}
          className="scroll-indicator absolute hidden sm:flex flex-col items-center gap-3 pointer-events-none"
          style={{ zIndex: 20, right: 'clamp(1rem, 3vw, 2rem)', top: '50%', transform: 'translateY(-50%)' }}
          aria-hidden
        >
          <span style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 'clamp(8px, 1vw, 10px)',
            fontWeight: 600,
            letterSpacing: '0.35em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.88)',
            writingMode: 'vertical-lr',
            textShadow: '0 0 12px rgba(5,12,22,0.8), 0 1px 3px rgba(0,0,0,0.5)',
          }}>
            Scroll
          </span>
          {/* Line */}
          <div
            style={{
              position: 'relative',
              width: 1,
              height: 'clamp(40px, 8vh, 60px)',
              minHeight: 'clamp(40px, 8vh, 60px)',
              overflow: 'hidden',
              borderRadius: 1,
              background: 'linear-gradient(to bottom, transparent, rgba(0,136,68,0.4), transparent)',
            }}
          >
            <div
              className="scroll-sweep absolute left-0 right-0"
              style={{
                height: '40%',
                background: `linear-gradient(to bottom, ${GREEN}, rgba(0,136,68,0.5))`,
              }}
            />
          </div>
        </motion.div>
        )}

      </section>
    </>
  );
}