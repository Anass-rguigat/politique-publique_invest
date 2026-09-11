import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSectorsSection } from '../../../api/hooks/useSectorsSection';

const GREEN = '#006233';
const BG   = '#050c16';

const MAX_ROTATION = 48;
const MAX_DEPTH    = 180;
const MIN_SCALE    = 0.72;
const SCALE_RANGE  = 0.28;
const FRICTION     = 0.88;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes rg-shimmer {
  from { background-position: 0% center; }
  to   { background-position: 300% center; }
}
.rg-gold {
  background: linear-gradient(110deg,#004d20 0%,#006233 20%,#00a050 38%,#008844 52%,#006233 70%,#00b859 84%,#004d20 100%);
  background-size: 300% auto;
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: rg-shimmer 9s linear infinite;
}

@keyframes rg-scan {
  from { top: -2px; } to { top: calc(100% + 2px); }
}
.rg-scan { animation: rg-scan 3.2s ease-in-out infinite; }

@keyframes rg-skel-shine {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.rg-stage {
  position: relative;
  width: 100%;
  overflow: hidden;
  perspective: 1600px;
  perspective-origin: 50% 52%;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  touch-action: pan-y;
}
.rg-stage:active { cursor: grabbing; }

.rg-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
}

.rg-card {
  position: absolute;
  top: 50%;
  border-radius: 18px;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border: 1px solid rgba(0,0,0,0.06);
  background: #ffffff;
  will-change: transform;
  transform-origin: center center;
}

.rg-img {
  position: absolute; inset: 0;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.rg-grad {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(5,12,22,.92) 0%,
    rgba(5,12,22,.5) 42%,
    transparent 100%
  );
}

.rg-body {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  z-index: 4;
  padding: clamp(12px, 2vw, 18px) clamp(12px, 2vw, 16px);
}

.rg-arrow-wrap { 
  display: flex; 
  align-items: center; 
  gap: clamp(4px, 1vw, 6px); 
  flex-shrink: 0; 
}

.rg-arrow-btn {
  width: clamp(32px, 8vw, 40px);
  height: clamp(32px, 8vw, 40px);
  border-radius: 50%;
  border: 1px solid rgba(0,0,0,0.1);
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0f172a;
  cursor: pointer;
  transition: background .2s, border-color .2s, transform .15s;
  flex-shrink: 0;
}

.rg-arrow-btn:hover { 
  background: rgba(0,0,0,.06); 
  border-color: rgba(0,0,0,.2); 
  transform: scale(1.08); 
}

.rg-arrow-btn:active { 
  transform: scale(0.96); 
}

.rg-noise {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: .025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

@media (max-width: 640px) {
  .rg-stage {
    touch-action: pan-y pinch-zoom;
  }
  
  .rg-arrow-btn svg {
    width: clamp(16px, 4vw, 20px);
    height: clamp(16px, 4vw, 20px);
  }
}

@media (min-width: 641px) and (max-width: 1024px) {
  .rg-stage {
    perspective: 1400px;
  }
}
`;

export default function SectorsSection() {
  const { sectors, loading, error } = useSectorsSection();
  const N = sectors.length;
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);

  const sectionRef = useRef(null);
  const headerRef  = useRef(null);
  const stageRef   = useRef(null);
  const cardRefs   = useRef([]);
  const inView = useInView(sectionRef, { once: true, margin: '-80px' });
  const hdrIn  = useInView(headerRef,  { once: true, margin: '-60px' });

  const scrollX    = useRef(0);
  const velX       = useRef(0);
  const rafId      = useRef(null);
  const dragging   = useRef(false);
  const dragStartX = useRef(0);
  const dragStartS = useRef(0);
  const lastDX     = useRef(0);
  const lastDT     = useRef(0);

  const CW    = useRef(200);
  const CH    = useRef(324);
  const STEP  = useRef(214);
  const TRACK = useRef(2140);
  const VWH   = useRef(720);
  const isMobileCalc = useRef(false);

  function calcDims() {
    const vpW = window.innerWidth;
    
    let cw, ch, gap, mobile;

    if (vpW < 480) {
      mobile = true;
      cw = Math.round(vpW / 3.2);
      gap = 8;
    } else if (vpW < 768) {
      mobile = true;
      cw = Math.round(vpW / 3.8);
      gap = 10;
    } else if (vpW < 1024) {
      mobile = false;
      cw = Math.round(vpW / 4.8);
      gap = 11;
    } else {
      mobile = false;
      cw = Math.round(vpW / 5.8);
      gap = 12;
    }

    ch = Math.round(cw * 1.35);
    const step = cw + gap;

    CW.current    = cw;
    CH.current    = ch;
    STEP.current  = step;
    TRACK.current = step * N;
    VWH.current   = vpW * 0.5;
    isMobileCalc.current = mobile;
    setIsMobileView(vpW < 768);
  }

  function tfm(screenX) {
    const h   = VWH.current;
    const n   = Math.max(-1, Math.min(1, screenX / h));
    const inv = 1 - Math.abs(n);

    const ry    = -n * MAX_ROTATION;
    const tz    = inv * MAX_DEPTH;
    const scale = MIN_SCALE + inv * SCALE_RANGE;

    return `translate3d(${screenX}px, -50%, ${tz}px) rotateY(${ry}deg) scale(${scale})`;
  }

  function updateCards() {
    const track = TRACK.current;
    const step  = STEP.current;
    const h     = VWH.current;
    const cw    = CW.current;
    const ch    = CH.current;
    const s     = scrollX.current;

    cardRefs.current.forEach((card, i) => {
      if (!card) return;

      let raw = i * step - s;
      raw = ((raw % track) + track) % track;
      if (raw > track / 2) raw -= track;

      if (Math.abs(raw) > h + cw * 0.6) {
        card.style.visibility = 'hidden';
        return;
      }

      card.style.visibility = 'visible';
      card.style.width      = cw + 'px';
      card.style.height     = ch + 'px';
      card.style.left       = h + 'px';
      card.style.marginLeft = (-cw / 2) + 'px';
      card.style.transform  = tfm(raw);
      card.style.zIndex     = String(Math.round(10000 - Math.abs(raw)));
    });
  }

  function tick() {
    if (!dragging.current) {
      scrollX.current += velX.current;
      velX.current    *= FRICTION;
      if (Math.abs(velX.current) < 0.04) velX.current = 0;
    }
    const track = TRACK.current;
    scrollX.current = ((scrollX.current % track) + track) % track;
    updateCards();
    rafId.current = requestAnimationFrame(tick);
  }

  function snapToNearest() {
    const step  = STEP.current;
    const track = TRACK.current;
    const s     = scrollX.current;
    const near  = Math.round(s / step) * step;
    let diff    = near - s;
    if (diff >  track / 2) diff -= track;
    if (diff < -track / 2) diff += track;
    velX.current = diff * 0.14;
  }

  function goTo(idx) {
    const step  = STEP.current;
    const track = TRACK.current;
    const target = ((idx * step % track) + track) % track;
    let diff = target - scrollX.current;
    if (diff >  track / 2) diff -= track;
    if (diff < -track / 2) diff += track;
    velX.current = diff * 0.12;
  }

  function getFront() {
    const step  = STEP.current;
    const track = TRACK.current;
    const s     = ((scrollX.current % track) + track) % track;
    return Math.round(s / step) % N;
  }

  useEffect(() => {
    calcDims();
    if (N > 0) rafId.current = requestAnimationFrame(tick);
    
    const handleResize = () => {
      calcDims();
      updateCards();
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(rafId.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [N]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const px = (e) => e.touches ? e.touches[0].clientX : e.clientX;

    const down = (e) => {
      if (e.target.closest('a') || e.target.closest('[data-rg-arrow]')) return;
      dragging.current = true;
      velX.current     = 0;
      dragStartX.current = px(e);
      dragStartS.current = scrollX.current;
      lastDX.current     = px(e);
      lastDT.current     = Date.now();
    };

    const move = (e) => {
      if (!dragging.current) return;
      e.preventDefault();
      const cx = px(e);
      scrollX.current = dragStartS.current + (dragStartX.current - cx);
      const now = Date.now();
      if (now - lastDT.current > 8) {
        velX.current   = (lastDX.current - cx) * 0.65;
        lastDX.current = cx;
        lastDT.current = now;
      }
    };

    const up = () => {
      if (!dragging.current) return;
      dragging.current = false;
      if (Math.abs(velX.current) < 3) snapToNearest();
    };

    el.addEventListener('mousedown',  down, { passive: true });
    el.addEventListener('touchstart', down, { passive: true });
    window.addEventListener('mousemove',  move, { passive: false });
    window.addEventListener('touchmove',  move, { passive: false });
    window.addEventListener('mouseup',   up);
    window.addEventListener('touchend',  up);
    
    return () => {
      el.removeEventListener('mousedown',  down);
      el.removeEventListener('touchstart', down);
      window.removeEventListener('mousemove',  move);
      window.removeEventListener('touchmove',  move);
      window.removeEventListener('mouseup',   up);
      window.removeEventListener('touchend',  up);
    };
  }, []);

  return (
    <>
      <style>{CSS}</style>
      <section
        ref={sectionRef}
        id="sectors"
        style={{
          background: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
          padding: 'clamp(3rem, 5vw, 6rem) 0 clamp(1rem, 2vw, 2rem)'
        }}
      >
        <div className="rg-noise" />
        <div style={{ position: 'relative', zIndex: 1 }}>

          {/* ── HEADER ── */}
          <div ref={headerRef} style={{
            maxWidth: 1360,
            margin: '0 auto',
            padding: '0 clamp(1rem, 4vw, 3.5rem)',
            marginBottom: 'clamp(1.5rem, 3vw, 2rem)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 'clamp(1rem, 2vw, 2rem)',
          }}>
            <div style={{ flex: 1, minWidth: 'min(100%, 300px)' }}>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={hdrIn ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: .55, ease: [.22, 1, .36, 1] }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'clamp(8px, 1.5vw, 13px)',
                  marginBottom: 'clamp(10px, 1.5vw, 14px)',
                }}
              >
                <div style={{
                  position: 'relative',
                  width: 'clamp(30px, 4vw, 46px)',
                  height: 1,
                  overflow: 'hidden',
                  flexShrink: 0,
                }}>
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to right,transparent,rgba(0,98,51,.32))'
                  }} />
                  <div className="rg-scan" style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    height: '100%',
                    background: 'linear-gradient(to right,transparent,#006233,transparent)'
                  }} />
                </div>
                <span style={{
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: 'clamp(8px, 1vw, 10px)',
                  fontWeight: 600,
                  letterSpacing: '0.28em',
                  textTransform: 'uppercase',
                  color: '#0f172a',
                  whiteSpace: 'nowrap',
                }}>
                  SECTEURS À FORT POTENTIEL
                  </span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 22 }}
                animate={hdrIn ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: .78, delay: .08, ease: [.16, 1, .3, 1] }}
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: isMobileView ? 'clamp(1.1rem, 2.2vw, 1.5rem)' : 'clamp(1.4rem, 3vw, 2.5rem)',
                  fontWeight: 600,
                  lineHeight: 1.2,
                  letterSpacing: '-0.01em',
                  color: '#0f172a',
                  margin: 0,
                }}
              >
                Les secteurs clés moteurs de {' '}
                <span style={{ color: '#006233', fontWeight: 600 }}>la croissance du Maroc</span>
              </motion.h2>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={hdrIn ? { scaleX: 1 } : {}}
                transition={{ duration: .55, delay: .24, ease: [.22, 1, .36, 1] }}
                style={{
                  height: 1,
                  width: 'clamp(40px, 5vw, 52px)',
                  marginTop: 'clamp(12px, 2vw, 18px)',
                  background: `linear-gradient(to right,${GREEN},transparent)`,
                  transformOrigin: 'left'
                }}
              />

              {error && (
                <p style={{
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: 'clamp(11px, 1.5vw, 13px)',
                  color: '#94a3b8',
                  marginTop: 'clamp(6px, 1vw, 8px)',
                  margin: 0,
                }}>
                  Les données ne sont pas disponibles pour le moment.
                </p>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={hdrIn ? { opacity: 1 } : {}}
              transition={{ duration: .4, delay: .3 }}
              className="rg-arrow-wrap"
              style={{ marginTop: 'clamp(0px, 1vw, 8px)' }}
            >
              <button
                type="button"
                data-rg-arrow
                className="rg-arrow-btn"
                aria-label="Previous"
                onClick={() => { velX.current = 0; goTo((getFront() - 1 + N) % N); }}
              >
                <ArrowLeft size={20} strokeWidth={2} style={{ width: 'clamp(16px, 4vw, 20px)', height: 'clamp(16px, 4vw, 20px)' }} />
              </button>
              <button
                type="button"
                data-rg-arrow
                className="rg-arrow-btn"
                aria-label="Next"
                onClick={() => { velX.current = 0; goTo((getFront() + 1) % N); }}
              >
                <ArrowRight size={20} strokeWidth={2} style={{ width: 'clamp(16px, 4vw, 20px)', height: 'clamp(16px, 4vw, 20px)' }} />
              </button>
            </motion.div>
          </div>

          {/* ── CAROUSEL ── */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: .9, delay: .2, ease: [.16, 1, .3, 1] }}
            style={{
              width: '100vw',
              marginLeft: 'calc(-50vw + 50%)',
              position: 'relative',
            }}
          >
            {N === 0 ? (
              <div style={{
                height: 'clamp(240px, 35vw, 540px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'clamp(8px, 1.5vw, 14px)',
                padding: '0 clamp(1rem, 4vw, 2rem)',
                flexWrap: 'wrap',
              }}>
                {loading ? (
                  [...Array(Math.max(2, Math.floor(window.innerWidth / 150)))].map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: 'clamp(140px, 20vw, 220px)',
                        height: 'clamp(190px, 27vw, 360px)',
                        borderRadius: 18,
                        background: 'linear-gradient(135deg,rgba(0,0,0,0.06) 0%,rgba(0,0,0,0.03) 100%)',
                        border: '1px solid rgba(0,0,0,0.06)',
                        animation: 'rg-skel-shine 1.5s ease-in-out infinite',
                        animationDelay: `${i * 0.08}s`,
                        flexShrink: 0,
                      }}
                    />
                  ))
                ) : (
                  <p style={{
                    fontFamily: "'DM Sans',sans-serif",
                    fontSize: 'clamp(13px, 2vw, 16px)',
                    color: '#64748b',
                  }}>
                    Aucun secteur disponible.
                  </p>
                )}
              </div>
            ) : (
              <div
                ref={stageRef}
                className="rg-stage"
                style={{ height: 'clamp(240px, 35vw, 540px)' }}
              >
                <div className="rg-inner">
                  {sectors.map((s, i) => (
                    <div
                      key={s.slug}
                      ref={el => { cardRefs.current[i] = el; }}
                      className="rg-card"
                      style={{ visibility: 'hidden' }}
                      onClick={() => { if (Math.abs(velX.current) < 2) goTo(i); }}
                    >
                      <div
                        className="rg-img"
                        style={{ backgroundImage: s.img ? `url("${s.img}")` : undefined }}
                      />
                      <div className="rg-grad" />
                      <div className="rg-body">
                        <h3 style={{
                          fontFamily: "'DM Sans',sans-serif",
                          fontSize: 'clamp(0.6rem, 0.75vw, 0.75rem)',
                          fontWeight: 600,
                          lineHeight: 1,
                          color: '#ffffff',
                          marginBottom: 'clamp(8px, 1.2vw, 12px)',
                          margin: 0,
                          paddingRight: '2px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {s.title}
                        </h3>
                        <Link
                          to={`/secteurs/${s.slug}`}
                          onClick={e => e.stopPropagation()}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 'clamp(4px, 0.8vw, 7px)',
                            textDecoration: 'none',
                            cursor: 'pointer',
                          }}
                        >
                          <span style={{
                            width: 12,
                            height: 1,
                            background: `linear-gradient(to right,${GREEN},transparent)`,
                            flexShrink: 0,
                          }} />
                          <span style={{
                            fontFamily: "'DM Sans',sans-serif",
                            fontSize: 'clamp(7.5px, 0.9vw, 8.5px)',
                            fontWeight: 600,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            color: '#ffffff',
                            whiteSpace: 'nowrap',
                          }}>
                            Explorer
                          </span>
                          <ArrowRight style={{
                            width: 'clamp(10px, 1.5vw, 13px)',
                            height: 'clamp(10px, 1.5vw, 13px)',
                            color: GREEN,
                            flexShrink: 0,
                          }} />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

        </div>
      </section>
    </>
  );
}