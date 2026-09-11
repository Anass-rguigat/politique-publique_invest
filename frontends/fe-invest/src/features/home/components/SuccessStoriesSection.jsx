import { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { motion, useInView } from 'framer-motion';
import { fetchHistoiresLandingPage } from '../../../api/contentApi';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const GREEN = '#006233';
const DARK  = '#0f172a';
const LIGHT = '#ffffff';
const EASE  = { smooth: [0.22, 1, 0.36, 1], out: [0.16, 1, 0.3, 1] };

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes header-scan {
  from { top: -2px; } to { top: calc(100% + 2px); }
}
.header-scan { animation: header-scan 3.2s ease-in-out infinite; }

.story-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: .025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

@keyframes skeleton-shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}

.story-skeleton {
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

.story-nav-btn {
  width: 48px; height: 48px; border-radius: 50%;
  border: 1px solid rgba(0,0,0,0.08);
  background: #ffffff;
  display: flex; align-items: center; justify-content: center;
  color: ${DARK}; cursor: pointer;
  transition: all 0.25s cubic-bezier(0.22,1,0.36,1);
  box-shadow: 0 8px 20px -12px rgba(0,0,0,0.2);
  flex-shrink: 0;
}
.story-nav-btn:hover {
  background: #ffffff;
  border-color: ${GREEN}40;
  color: ${GREEN};
  transform: scale(1.08);
  box-shadow: 0 12px 24px -12px rgba(0,98,51,0.25);
}
.story-nav-btn:active { transform: scale(0.96); }
.story-nav-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
  pointer-events: none;
}

.story-dot {
  height: 3px; border-radius: 2px; border: none; padding: 0;
  cursor: pointer; transition: width 0.4s cubic-bezier(.16,1,.3,1), background 0.3s;
  background: rgba(15,23,42,0.12);
}
.story-dot.active { background: ${GREEN}; }

.story-card-container {
  position: relative;
  width: 100%;
  height: clamp(280px, 28vw, 360px);
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 20px 40px -16px rgba(0,0,0,0.15), 0 2px 8px -4px rgba(0,0,0,0.05);
  transition: box-shadow 0.3s ease;
  border: 1px solid rgba(0,0,0,0.06);
}
.story-card-container:hover {
  box-shadow: 0 30px 60px -20px rgba(0,98,51,0.25), 0 0 0 1px rgba(0,98,51,0.1);
}

.story-inner {
  display: flex;
  height: 100%;
  background: #ffffff;
}
@media(max-width:768px){
  .story-inner { flex-direction: column; }
  .story-photo { width: 100%!important; height: 160px!important; }
  .story-card-container { height: clamp(380px, 70vw, 420px); }
}
@media(max-width:480px){
  .story-card-container { height: clamp(420px, 80vw, 460px); }
}

.story-nav-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
}
`;

function StoryCard({ story }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImg = story.img && !imgFailed;

  return (
    <div className="story-card-container">
      <div className="story-inner">
        <div
          className="story-photo"
          style={{
            position: 'relative',
            width: '38%',
            flexShrink: 0,
            overflow: 'hidden',
            background: 'linear-gradient(145deg, #0f172a 0%, #1e3a2f 100%)',
          }}
        >
          {showImg ? (
            <img
              src={story.img}
              alt={story.name}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 20%',
              }}
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(145deg, #0f172a 0%, #1e3a2f 100%)',
            }}/>
          )}
          
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0,20,10,0.8) 0%, transparent 60%)',
          }} />

          {story.company && (
            <div style={{
              position: 'absolute',
              bottom: 16,
              left: 16,
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 'clamp(8px, 0.8vw, 9px)',
              fontWeight: 700,
              letterSpacing: '0.22em',
              textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.6)',
            }}>
              {story.company}
            </div>
          )}
        </div>

        <div style={{
          flex: 1,
          minWidth: 0,
          background: '#ffffff',
          padding: 'clamp(20px, 3vw, 32px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          borderLeft: '1px solid rgba(0,0,0,0.05)',
        }}>
          <h3 style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 'clamp(1rem, 1.5vw, 1.3rem)',
            fontWeight: 600,
            lineHeight: 1.2,
            letterSpacing: '-0.02em',
            color: DARK,
            margin: 0,
          }}>
            {story.name}
          </h3>

          {story.role && (
            <p style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 'clamp(10px, 0.9vw, 11px)',
              fontWeight: 400,
              lineHeight: 1.5,
              color: 'rgba(15,23,42,0.4)',
              margin: '4px 0 16px',
            }}>
              {story.role}
            </p>
          )}

          <div style={{
            height: 1,
            width: 40,
            marginBottom: 20,
            background: `linear-gradient(to right, ${GREEN}, transparent)`,
          }} />

          <p style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 'clamp(11px, 1vw, 13px)',
            fontWeight: 400,
            lineHeight: 1.8,
            color: 'rgba(15,23,42,0.68)',
            margin: 0,
            textAlign: 'justify',
            textWrap: 'pretty',
            overflowWrap: 'anywhere',
            hyphens: 'auto',
            display: '-webkit-box',
            WebkitLineClamp: 5,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {story.desc}
          </p>
        </div>
      </div>
    </div>
  );
}

function StorySkeletonCard() {
  return (
    <div className="story-card-container">
      <div className="story-inner">
        <div
          style={{
            position: 'relative',
            width: '38%',
            flexShrink: 0,
            overflow: 'hidden',
            background: 'linear-gradient(145deg, #0f172a 0%, #1e3a2f 100%)',
          }}
        />

        <div style={{
          flex: 1,
          minWidth: 0,
          background: '#ffffff',
          padding: 'clamp(20px, 3vw, 32px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          borderLeft: '1px solid rgba(0,0,0,0.05)',
        }}>
          <div className="story-skeleton" style={{ height: 24, width: '75%', marginBottom: 8 }} />
          <div className="story-skeleton" style={{ height: 12, width: '50%', marginBottom: 16 }} />
          <div style={{ height: 1, width: 40, marginBottom: 20, background: `linear-gradient(to right, ${GREEN}, transparent)` }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="story-skeleton" style={{ height: 12, width: '100%' }} />
            <div className="story-skeleton" style={{ height: 12, width: '98%' }} />
            <div className="story-skeleton" style={{ height: 12, width: '95%' }} />
            <div className="story-skeleton" style={{ height: 12, width: '70%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SuccessStoriesSection({ previewMode = false, previewData = null }) {
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(!previewMode);
  const [currentIndex, setCurrentIndex] = useState(0);
  const inView = useInView(sectionRef, { once: true, margin: '-80px' });
  const hdrIn = useInView(headerRef, { once: true, margin: '-60px' });
  const sectionInView = previewMode ? true : inView;
  const headerInView = previewMode ? true : hdrIn;

  useEffect(() => {
    if (previewMode) return undefined;
    if (!inView) return undefined;
    let cancelled = false;
    setLoading(true);
    fetchHistoiresLandingPage()
      .then((list) => {
        if (!cancelled && list?.length) {
          setStories(
            list.map((item) => ({
              id: item.id,
              company: item.title,
              name: item.title,
              role: item.speakerName || '',
              desc: item.description,
              img: item.imageUrl || '',
            }))
          );
        } else if (!cancelled) {
          setStories([]);
        }
      })
      .catch(() => {
        if (!cancelled) setStories([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [inView, previewMode]);

  const previewStories = useMemo(
    () =>
      (previewData || []).map((item, i) => ({
        id: item.id || `preview-${i}`,
        company: item.title || '',
        name: item.title || '',
        role: item.speakerName || '',
        desc: item.description || '',
        img: item.imageUrl || '',
      })),
    [previewData],
  );

  const displayStories = previewMode ? previewStories : stories;
  const showLoading = previewMode ? false : loading;

  useEffect(() => {
    if (previewMode) setCurrentIndex(0);
  }, [previewMode, previewData]);

  useEffect(() => {
    if (currentIndex > displayStories.length - 1) {
      setCurrentIndex(Math.max(0, displayStories.length - 1));
    }
  }, [currentIndex, displayStories.length]);

  const handleNext = useCallback(() => {
    if (currentIndex < displayStories.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, displayStories.length]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex]);

  const handleDotClick = useCallback((index) => {
    setCurrentIndex(index);
  }, []);

  return (
    <>
      <style>{CSS}</style>

      <section
        ref={sectionRef}
        id={previewMode ? undefined : 'success-stories'}
        className={previewMode ? 'story-section--preview' : undefined}
        style={{
          background: LIGHT,
          position: 'relative',
          overflow: 'hidden',
          padding: 'clamp(4rem, 8vw, 7rem) 0',
        }}
      >
        <div className="story-noise" />

        <div style={{
          position: 'absolute',
          top: -100,
          right: -100,
          width: 480,
          height: 480,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,98,51,0.03) 0%, transparent 62%)',
          pointerEvents: 'none',
          zIndex: 0,
        }} />
        <div style={{
          position: 'absolute',
          bottom: -60,
          left: -60,
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,98,51,0.02) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }} />

        <div style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: 1360,
          margin: '0 auto',
          padding: '0 clamp(1.5rem, 5vw, 4rem)',
        }}>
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
                  <div className="header-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: `linear-gradient(to right, transparent, ${GREEN}, transparent)` }} />
                </div>
                <span style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 'clamp(0.6rem, 1.5vw, 0.7rem)',
                  fontWeight: 600,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: DARK,
                  whiteSpace: 'nowrap',
                }}>
                  TÉMOIGNAGES D'INVESTISSEURS
                </span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 22 }}
                animate={headerInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.78, delay: 0.08, ease: EASE.out }}
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 'clamp(1.3rem, 3.2vw, 2.5rem)',
                  fontWeight: 600,
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                  color: DARK,
                  margin: 0,
                }}
              >
                Histoires de{' '}
                <span style={{ color: GREEN, fontWeight: 600 }}>réussite</span>
              </motion.h2>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={headerInView ? { scaleX: 1 } : {}}
                transition={{ duration: 0.55, delay: 0.26, ease: EASE.smooth }}
                style={{
                  height: 1,
                  width: 52,
                  marginTop: 18,
                  background: `linear-gradient(to right, ${GREEN}, transparent)`,
                  transformOrigin: 'left',
                }}
              />
            </div>

            <div className="story-nav-wrapper">
              <button
                onClick={handlePrev}
                className="story-nav-btn"
                disabled={currentIndex === 0}
                aria-label="Histoire précédente"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                onClick={handleNext}
                className="story-nav-btn"
                disabled={currentIndex === displayStories.length - 1}
                aria-label="Histoire suivante"
              >
                <ChevronRight size={22} />
              </button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={sectionInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.2, ease: EASE.out }}
          >
            {showLoading ? (
              <StorySkeletonCard />
            ) : displayStories.length === 0 ? (
              <div style={{
                height: 'clamp(280px, 28vw, 360px)',
                borderRadius: 22,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 15,
                color: '#64748b',
                border: '1px solid rgba(0,0,0,0.06)',
              }}>
                Aucune histoire pour le moment.
              </div>
            ) : (
              <>
                <StoryCard
                  story={displayStories[currentIndex]}
                />

                <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {displayStories.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        className={`story-dot ${i === currentIndex ? 'active' : ''}`}
                        onClick={() => handleDotClick(i)}
                        style={{
                          width: i === currentIndex ? 60 : 24,
                        }}
                        aria-label={`Aller à l'histoire ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </div>
      </section>
    </>
  );
}