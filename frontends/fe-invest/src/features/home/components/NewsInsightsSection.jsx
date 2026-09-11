import { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useMotionValue, useTransform, animate } from 'framer-motion';
import { Newspaper, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ROUTES } from '../../../config/paths';
import { fetchEvenementsLandingPage } from '../../../api/contentApi';

const GREEN = '#006233';
const DARK = '#0f172a';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes ni-scan { from { top: -2px; } to { top: calc(100% + 2px); } }
.ni-scan { animation: ni-scan 3.2s ease-in-out infinite; }

@keyframes ni-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(0,98,51,0.45); }
  70%  { box-shadow: 0 0 0 9px rgba(0,98,51,0); }
  100% { box-shadow: 0 0 0 0 rgba(0,98,51,0); }
}
.ni-pulse { animation: ni-pulse 2.4s ease-out infinite; }

.ni-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: .025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

@keyframes skeleton-shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}

.ni-skeleton {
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

.ni-slider-track {
  display: flex;
  will-change: transform;
  touch-action: pan-y pinch-zoom;
}
.ni-slider-card {
  flex: 0 0 auto;
  scroll-snap-align: start;
}

.ni-arrow {
  width: 44px; height: 44px; border-radius: 50%;
  border: 1px solid rgba(0,0,0,0.1); background: #fff;
  display: flex; align-items: center; justify-content: center;
  color: #0f172a; cursor: pointer; flex-shrink: 0;
  transition: background .2s, border-color .2s, transform .15s;
}
.ni-arrow:hover  { background: rgba(0,0,0,.06); border-color: rgba(0,0,0,.2); transform: scale(1.08); }
.ni-arrow:active { transform: scale(0.95); }
.ni-arrow:disabled { opacity: 0.4; cursor: not-allowed; }

.ni-dot {
  height: 3px; border-radius: 2px; border: none; padding: 0; cursor: pointer;
  background: rgba(0,0,0,0.14);
  transition: width .35s cubic-bezier(.16,1,.3,1), background .35s;
}
.ni-dot.active { background: #006233; }

@media (max-width: 639px) {
  .ni-slider-card { min-width: 100%; }
}
@media (min-width: 640px) and (max-width: 1023px) {
  .ni-slider-card { min-width: calc(50% - 12px); }
}
@media (min-width: 1024px) {
  .ni-slider-card { min-width: calc(33.333% - 14px); }
}
`;

function formatEventDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '';
  try {
    const d = new Date(isoDate);
    if (Number.isNaN(d.getTime())) return isoDate;
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return isoDate;
  }
}

const CARD_GAP = 24;
const SLIDE_DURATION = 0.5;

function SkeletonNewsCard() {
  return (
    <motion.article
      className="ni-slider-card"
      style={{
        background: '#ffffff',
        border: '1px solid rgba(0,0,0,0.07)',
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}
    >
      <div style={{ height: 180, background: 'rgba(0,0,0,0.02)', position: 'relative' }}>
        <div className="ni-skeleton" style={{ position: 'absolute', inset: 0 }} />
      </div>
      <div style={{ padding: '20px 22px 24px' }}>
        <div className="ni-skeleton" style={{ height: 10, width: 120, marginBottom: 12 }} />
        <div className="ni-skeleton" style={{ height: 18, width: '90%', marginBottom: 12 }} />
        <div className="ni-skeleton" style={{ height: 12, width: '100%', marginBottom: 6 }} />
        <div className="ni-skeleton" style={{ height: 12, width: '95%', marginBottom: 18 }} />
        <div className="ni-skeleton" style={{ height: 12, width: 110 }} />
      </div>
    </motion.article>
  );
}

export default function NewsInsightsSection({ previewMode = false, previewData = null }) {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const sliderRef = useRef(null);
  const inView = useInView(sectionRef, { once: true, margin: '-80px' });
  const hdrIn = useInView(headerRef, { once: true, margin: '-60px' });
  const sectionInView = previewMode ? true : inView;
  const headerInView = previewMode ? true : hdrIn;

  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(!previewMode);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  indexRef.current = index;
  const [cardsPerView, setCardsPerView] = useState(3);
  const [containerWidth, setContainerWidth] = useState(0);
  const dragX = useMotionValue(0);
  const trackX = useMotionValue(0);

  useEffect(() => {
    if (previewMode) return undefined;
    if (!inView) return undefined;
    let cancelled = false;
    setLoading(true);
    fetchEvenementsLandingPage()
      .then((list) => {
        if (!cancelled && list?.length) {
          const sorted = [...list].sort((a, b) => {
            const ta = a?.date ? new Date(a.date).getTime() : 0;
            const tb = b?.date ? new Date(b.date).getTime() : 0;
            return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
          });
          setNews(sorted);
        } else if (!cancelled) {
          setNews([]);
        }
      })
      .catch(() => {
        if (!cancelled) setNews([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [inView, previewMode]);

  const previewNews = useMemo(() => {
    const list = (previewData || []).map((item, i) => ({
      id: item.id || `preview-${i}`,
      title: item.title || '',
      date: item.date || '',
      description: item.description || '',
      linkUrl: item.linkUrl || '',
      imageUrl: item.imageUrl || '',
    }));
    return [...list].sort((a, b) => {
      const ta = a?.date ? new Date(a.date).getTime() : 0;
      const tb = b?.date ? new Date(b.date).getTime() : 0;
      return (Number.isFinite(tb) ? tb : 0) - (Number.isFinite(ta) ? ta : 0);
    });
  }, [previewData]);

  const displayNews = previewMode ? previewNews : news;
  const showLoading = previewMode ? false : loading;

  const updateCardsPerView = useCallback(() => {
    const w = window.innerWidth;
    if (w < 640) setCardsPerView(1);
    else if (w < 1024) setCardsPerView(2);
    else setCardsPerView(3);
  }, []);

  useEffect(() => {
    updateCardsPerView();
    window.addEventListener('resize', updateCardsPerView);
    return () => window.removeEventListener('resize', updateCardsPerView);
  }, [updateCardsPerView]);

  const cardWidth = containerWidth > 0 ? (containerWidth - CARD_GAP * (cardsPerView - 1)) / cardsPerView : 320;
  const totalSlidesComputed = Math.max(1, displayNews.length - cardsPerView + 1);
  const maxIndexComputed = Math.max(0, totalSlidesComputed - 1);
  const clampedIndex = Math.min(maxIndexComputed, Math.max(0, index));

  useEffect(() => {
    if (previewMode) setIndex(0);
  }, [previewMode, previewData]);

  useEffect(() => {
    if (!sliderRef.current) return;
    const el = sliderRef.current;
    const onResize = () => {
      const w = el.offsetWidth || 0;
      setContainerWidth(w);
      const cw = w > 0 ? (w - CARD_GAP * (cardsPerView - 1)) / cardsPerView : 320;
      trackX.set(-indexRef.current * (cw + CARD_GAP));
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(el);
    onResize();
    return () => ro.disconnect();
  }, [cardsPerView, trackX]);

  const goTo = useCallback((next) => {
    const i = Math.min(maxIndexComputed, Math.max(0, next));
    setIndex(i);
    const offset = -i * (cardWidth + CARD_GAP);
    animate(trackX, offset, { duration: SLIDE_DURATION, ease: [0.22, 1, 0.36, 1] });
  }, [maxIndexComputed, cardWidth, trackX]);

  const goPrev = useCallback(() => goTo(index - 1), [goTo, index]);
  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);

  const onDragEnd = useCallback((_, info) => {
    const threshold = 50;
    if (info.offset.x > threshold) goTo(index - 1);
    else if (info.offset.x < -threshold) goTo(index + 1);
    else goTo(index);
    animate(dragX, 0, { duration: 0.25, ease: [0.22, 1, 0.36, 1] });
  }, [goTo, index, dragX]);

  const x = useTransform([trackX, dragX], ([t, d]) => t + d);

  return (
    <>
      <style>{CSS}</style>
      <section
        ref={sectionRef}
        id={previewMode ? undefined : 'news'}
        className={previewMode ? 'ni-section--preview' : undefined}
        style={{ background: '#ffffff', position: 'relative', overflow: 'hidden', padding: 'clamp(4rem,7vw,6rem) 0 clamp(2rem,4vw,4rem)' }}
      >
        <div className="ni-noise" />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>

          <div
            ref={headerRef}
            style={{ marginBottom: 'clamp(2rem,3.5vw,3rem)', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}
          >
            <div>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={headerInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}
              >
                <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, transparent, rgba(0,98,51,0.32))' }} />
                  <div className="ni-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right, transparent, #006233, transparent)' }} />
                </div>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: DARK }}>
                  Dernières actualités
                </span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 22 }}
                animate={headerInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.78, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 'clamp(1.5rem,3.2vw,2.5rem)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.02em', color: DARK, margin: 0 }}
              >
                Événements
              </motion.h2>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={headerInView ? { scaleX: 1 } : {}}
                transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                style={{ height: 1, width: 52, marginTop: 16, background: `linear-gradient(to right, ${GREEN}, transparent)`, transformOrigin: 'left' }}
              />
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={headerInView ? { opacity: 1 } : {}}
              transition={{ duration: 0.4, delay: 0.3 }}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <button
                type="button"
                aria-label="Previous"
                className="ni-arrow"
                onClick={goPrev}
                disabled={showLoading || displayNews.length === 0 || clampedIndex <= 0}
              >
                <ChevronLeft size={20} strokeWidth={2} />
              </button>
              <button
                type="button"
                aria-label="Next"
                className="ni-arrow"
                onClick={goNext}
                disabled={showLoading || displayNews.length === 0 || clampedIndex >= maxIndexComputed}
              >
                <ChevronRight size={20} strokeWidth={2} />
              </button>
            </motion.div>
          </div>

          <motion.div
            ref={sliderRef}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            style={{ overflow: 'hidden', marginLeft: -4, marginRight: -4 }}
          >
            {showLoading ? (
              <div style={{ display: 'flex', gap: CARD_GAP, willChange: 'transform' }}>
                {Array.from({ length: cardsPerView }).map((_, i) => (
                  <SkeletonNewsCard key={i} />
                ))}
              </div>
            ) : displayNews.length === 0 ? (
              <div style={{ minHeight: 320, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: '#64748b' }}>
                Aucune actualité pour le moment.
              </div>
            ) : (
              <motion.div
                className="ni-slider-track"
                style={{
                  gap: CARD_GAP,
                  x,
                }}
                drag={previewMode ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.15}
                onDrag={(_, info) => dragX.set(info.offset.x)}
                onDragEnd={onDragEnd}
              >
                {displayNews.map((n) => (
                  <motion.article
                    key={n.id}
                    className="ni-slider-card"
                    style={{
                      width: cardWidth,
                      minWidth: cardWidth,
                      background: '#ffffff',
                      border: '1px solid rgba(0,0,0,0.07)',
                      borderRadius: 16,
                      overflow: 'hidden',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                    }}
                    whileHover={{ y: -6, boxShadow: '0 12px 32px rgba(0,98,51,0.1)' }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'rgba(0,98,51,0.22)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'rgba(0,0,0,0.07)';
                    }}
                  >
                    <div style={{ height: 180, position: 'relative', overflow: 'hidden', background: 'rgba(0,0,0,0.02)' }}>
                      <div className="absolute inset-0 flex items-center justify-center" style={{ zIndex: 0 }}>
                        <Newspaper style={{ width: 48, height: 48, color: 'rgba(0,0,0,0.18)' }} />
                      </div>
                      {n.imageUrl && (
                        <img
                          src={n.imageUrl}
                          alt=""
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center', zIndex: 1 }}
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      )}
                    </div>
                    <div style={{ padding: '20px 22px 24px' }}>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(0,0,0,0.35)', marginBottom: 10 }}>
                        {formatEventDate(n.date)}
                      </p>
                      <h3 style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 'clamp(0.95rem,1.1vw,1.05rem)', lineHeight: 1.35, color: DARK, marginBottom: 10 }}>
                        {n.title}
                      </h3>
                      {n.description && (
                        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 400, lineHeight: 1.55, color: 'rgba(15,23,42,0.6)', marginBottom: 18, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {n.description}
                        </p>
                      )}
                      {n.linkUrl ? (
                        <a
                          href={n.linkUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6,
                            fontFamily: "'DM Sans', sans-serif",
                            fontSize: 11, fontWeight: 700,
                            letterSpacing: '0.14em', textTransform: 'uppercase',
                            color: GREEN, textDecoration: 'none',
                            transition: 'opacity 0.2s',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.opacity = '0.7'; }}
                          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
                        >
                          Lire la suite <ArrowUpRight size={14} style={{ flexShrink: 0 }} />
                        </a>
                      ) : (
                        <Link
                          to={ROUTES.NOUVELLES}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: 6,
                            fontFamily: "'DM Sans', sans-serif",
                            fontSize: 11, fontWeight: 700,
                            letterSpacing: '0.14em', textTransform: 'uppercase',
                            color: GREEN, textDecoration: 'none',
                            transition: 'opacity 0.2s',
                          }}
                          onMouseEnter={e => { e.currentTarget.style.opacity = '0.7'; }}
                          onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
                        >
                          Lire la suite <ArrowUpRight size={14} style={{ flexShrink: 0 }} />
                        </Link>
                      )}
                    </div>
                  </motion.article>
                ))}
              </motion.div>
            )}
          </motion.div>

          {!showLoading && displayNews.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 'clamp(20px,3vw,28px)' }}
            >
              {Array.from({ length: Math.max(1, displayNews.length - cardsPerView + 1) }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Slide ${i + 1}`}
                  onClick={() => goTo(i)}
                  className={`ni-dot ${i === clampedIndex ? 'active' : ''}`}
                  style={{ width: i === clampedIndex ? 28 : 10 }}
                />
              ))}
            </motion.div>
          )}

        </div>
      </section>
    </>
  );
}