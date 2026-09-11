import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight, MapPin, TrendingUp, Globe, Zap,
  LayoutGrid,
} from 'lucide-react';
import { ROUTES } from '../../config/paths';
import { FilteredProjectsSection } from '../../features/opportunities/components/FilteredProjectsSection';
import { OPPORTUNITES_CSS } from '../../features/opportunities/opportunitesStyles';
import CercleSection from '../../features/home/components/CercleSection';
import RapportsCarousel from '../../features/incitations/components/RapportsCarousel';

const GREEN      = '#006233';
const GREEN_DIM  = 'rgba(0,98,51,0.18)';
const GREEN_SOFT = 'rgba(0,98,51,0.08)';
const GREEN_MED  = 'rgba(0,98,51,0.12)';
const DARK       = '#0f172a';
const DARK_MID   = '#0f172a';
const DARK_DIM   = 'rgba(15,23,42,0.45)';
const DARK_05    = 'rgba(15,23,42,0.05)';
const WHITE      = '#ffffff';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes sd-shimmer {
  from { background-position: 0% center; }
  to   { background-position: 300% center; }
}
.sd-gold {
  background: linear-gradient(110deg,#004d20 0%,#006233 20%,#00a050 38%,#008844 52%,#006233 70%,#00b859 84%,#004d20 100%);
  background-size: 300% auto;
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: sd-shimmer 9s linear infinite;
}

@keyframes sd-scan {
  from { top: -2px; } to { top: calc(100% + 2px); }
}
.sd-scan { animation: sd-scan 3.2s ease-in-out infinite; }

@keyframes sd-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(0,98,51,0.4); }
  70%  { box-shadow: 0 0 0 8px rgba(0,98,51,0); }
  100% { box-shadow: 0 0 0 0 rgba(0,98,51,0); }
}
.sd-pulse { animation: sd-pulse 2.4s ease-out infinite; }

.sd-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: .025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

.sd-arrow-btn {
  width: 40px; height: 40px; border-radius: 50%;
  border: 1px solid rgba(0,0,0,0.1);
  background: #ffffff;
  display: flex; align-items: center; justify-content: center;
  color: #0f172a; cursor: pointer; flex-shrink: 0;
  transition: background .2s, border-color .2s, transform .15s;
}
.sd-arrow-btn:hover { background: rgba(0,0,0,.06); border-color: rgba(0,0,0,.2); transform: scale(1.08); }
.sd-arrow-btn:active { transform: scale(0.96); }

.sd-incitations-card {
  padding: clamp(1.25rem,3vw,1.75rem);
  border-radius: 16px;
  border: 1px solid rgba(0,0,0,0.07);
  background: #ffffff;
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 14px;
  transition: border-color .25s, box-shadow .25s, transform .25s;
  text-align: center;
}
.sd-incitations-card:hover {
  border-color: rgba(0,98,51,0.28);
  box-shadow: 0 12px 32px rgba(0,0,0,0.08);
  transform: translateY(-3px);
}

@keyframes sd-skeleton-pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.8; }
}
.sd-skeleton {
  background: linear-gradient(90deg, rgba(0,0,0,0.06) 25%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.06) 75%);
  background-size: 200% 100%;
  animation: sd-skeleton-pulse 1.5s ease-in-out infinite;
  border-radius: 6px;
}

.sd-stat-card {
  display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
  padding: 16px 20px; border-radius: 14px;
  border: 1px solid rgba(0,0,0,0.07);
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  position: relative; overflow: hidden;
  transition: border-color .2s, box-shadow .2s, transform .2s;
}
.sd-stat-card:hover {
  border-color: rgba(0,98,51,0.25);
  box-shadow: 0 8px 24px rgba(0,0,0,0.07);
  transform: translateY(-2px);
}

/* ── Stat cards grid on mobile: 2 per row ── */
.sd-stats-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
@media (max-width: 767px) {
  .sd-stats-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
}

.sd-sub-card {
  padding: 18px 20px; border-radius: 14px;
  border: 1px solid rgba(0,0,0,0.07);
  background: #ffffff;
  display: flex; align-items: flex-start; gap: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  transition: border-color .25s, box-shadow .25s, transform .25s;
  cursor: default;
}
.sd-sub-card:hover {
  border-color: rgba(0,98,51,0.28);
  box-shadow: 0 10px 28px rgba(0,0,0,0.08);
  transform: translateY(-3px);
}
.sd-sub-carousel { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; padding-bottom: 8px; }
.sd-sub-carousel::-webkit-scrollbar { height: 6px; }
.sd-sub-carousel .sd-sub-card { flex: 0 0 min(180px, 22vw); scroll-snap-align: start; justify-content: center; align-items: center; text-align: center; }
.sd-sub-card .sd-sub-inner { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; text-align: center; }

@media(min-width:720px){ .op-modal-2col { grid-template-columns:1fr 300px !important; } }
.op-modal-ov { position:fixed; inset:0; z-index:99999; display:flex; align-items:center; justify-content:center; padding:clamp(16px,4vw,40px); background:rgba(15,23,42,.52); backdrop-filter:blur(14px); }
.op-modal-box { width:100%; max-width:960px; height:92vh; max-height:92vh; border-radius:26px; background:#fff; border:1px solid rgba(0,0,0,.09); box-shadow:0 48px 120px rgba(0,0,0,.15); overflow:hidden; display:flex; flex-direction:column; position:relative; }
.op-modal-scroll { flex:1; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; }

.sd-opp-card {
  border: 1px solid rgba(0,0,0,0.07);
  background: #ffffff;
  border-radius: 16px; position: relative; overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  cursor: pointer;
  transition: border-color .25s, box-shadow .25s, transform .25s;
}
.sd-opp-card:hover {
  border-color: rgba(0,98,51,0.30);
  box-shadow: 0 16px 44px rgba(0,0,0,0.09), 0 0 0 1px rgba(0,98,51,0.07);
  transform: translateY(-4px);
}

.sd-eco-card {
  padding: 24px; border-radius: 18px;
  border: 1px solid rgba(0,0,0,0.07);
  background: #ffffff;
  box-shadow: 0 2px 10px rgba(0,0,0,0.04);
  transition: border-color .22s, box-shadow .22s, transform .22s;
}
.sd-eco-card:hover {
  border-color: rgba(0,98,51,0.22);
  box-shadow: 0 12px 32px rgba(0,0,0,0.08);
  transform: translateY(-3px);
}

.sd-related-card {
  padding: 22px 22px 18px; border-radius: 16px;
  border: 1px solid rgba(0,0,0,0.07);
  background: #ffffff; text-align: left;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  cursor: pointer; position: relative; overflow: hidden;
  transition: border-color .22s, box-shadow .22s, transform .22s;
}
.sd-related-card:hover {
  border-color: rgba(0,98,51,0.28);
  box-shadow: 0 12px 32px rgba(0,0,0,0.08);
  transform: translateY(-4px);
}

.sd-region-pill {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 7px 16px; border-radius: 100px; cursor: pointer;
  border: 1px solid rgba(0,0,0,0.1); background: transparent;
  font-family: 'DM Sans', sans-serif;
  font-size: 12px; font-weight: 500; color: #0f172a;
  white-space: nowrap;
  transition: background .2s, border-color .2s, color .2s, transform .18s;
}
.sd-region-pill:hover {
  background: rgba(0,98,51,0.06);
  border-color: rgba(0,98,51,0.25);
  color: #006233; transform: translateY(-1px);
}

.sd-scroll::-webkit-scrollbar { height: 3px; }
.sd-scroll::-webkit-scrollbar-thumb { background: rgba(0,98,51,0.2); border-radius: 3px; }

/* ══════════════════════════════════════════════
   RESPONSIVE OVERRIDES
══════════════════════════════════════════════ */

/* Overview 2-col → 1-col on mobile */
.sd-overview-grid {
  display: grid;
  grid-template-columns: minmax(0,1.2fr) minmax(0,0.8fr);
  gap: clamp(2rem,5vw,6rem);
  align-items: start;
}
@media (max-width: 900px) {
  .sd-overview-grid {
    grid-template-columns: 1fr;
    gap: 2.5rem;
  }
}

/* Hero scroll indicator hidden on small screens */
@media (max-width: 600px) {
  .sd-hero-scroll-indicator { display: none !important; }
}

/* CTA banner: stack on mobile */
.sd-cta-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 28px;
}
@media (max-width: 640px) {
  .sd-cta-inner {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* Opportunities header: stack on mobile */
.sd-opp-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 40px;
}
@media (max-width: 640px) {
  .sd-opp-header {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* Related sectors header */
.sd-related-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 36px;
}

/* Incitations grid: single col on very small screens */
.sd-incitations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}
@media (max-width: 480px) {
  .sd-incitations-grid {
    grid-template-columns: 1fr;
  }
}

/* Related cards grid */
.sd-related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 14px;
}
@media (max-width: 480px) {
  .sd-related-grid {
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
}

/* Ecosystem grid */
.sd-eco-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 18px;
}
@media (max-width: 480px) {
  .sd-eco-grid {
    grid-template-columns: 1fr;
  }
}

/* ── Hero ── */
.sd-hero-section { position: relative; min-height: 55vh; display: flex; flex-direction: column; justify-content: flex-end; overflow: hidden; }

@media (max-width: 768px) {
  .sd-hero-content { padding: 8rem 1.5rem 3rem !important; }
  .sd-hero-title { font-size: clamp(1.6rem, 6vw, 2.2rem) !important; }
  .sd-hero-tagline { font-size: 14px !important; max-width: 100% !important; }
  .sd-hero-scroll-indicator { display: none !important; }
}
`;

function Kicker({ children, inView, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}
    >
      <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
        <div className="sd-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: `linear-gradient(to right,transparent,${GREEN},transparent)` }} />
      </div>
      <span style={{
        fontFamily: "'DM Sans',sans-serif",
        fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600,
        letterSpacing: '0.32em', textTransform: 'uppercase',
        color: DARK,
      }}>
        {children}
      </span>
    </motion.div>
  );
}

function SectorHero({ sector }) {
  const { scrollY } = useScroll();
  const imgY    = useTransform(scrollY, [0, 600], [0, 90]);
  const opacity = useTransform(scrollY, [0, 380], [1, 0]);
  const y       = useTransform(scrollY, [0, 380], [0, -36]);

  const bg = sector.heroImage
    ? `url(${sector.heroImage})`
    : 'linear-gradient(135deg,#0f172a,#1e3a2f)';

  return (
    <section className="sd-hero-section">
      <motion.div style={{
        position: 'absolute', inset: '-10%', y: imgY,
        backgroundImage: bg, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 0,
      }} />
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(5,12,22,0.42)', zIndex: 1 }} />
      <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(to right,rgba(5,12,22,0.35) 0%,transparent 55%)' }} />
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2, zIndex: 10,
        background: `linear-gradient(to right,transparent,rgba(0,98,51,0.7) 20%,rgba(0,98,51,0.35) 50%,rgba(0,98,51,0.7) 80%,transparent)`,
      }} />
      <div className="sd-noise" style={{ zIndex: 3 }} />

      <div
        className="sd-hero-content"
        style={{
          position: 'relative', zIndex: 10,
          minHeight: '58vh',
          display: 'flex',
          alignItems: 'center',
          padding: 'clamp(9rem,18vh,14rem) clamp(2rem,6vw,4rem) clamp(4rem,8vh,6rem)',
          boxSizing: 'border-box',
        }}>
        <motion.div
          style={{ position: 'relative', opacity, y, width: '100%', maxWidth: 1360, margin: 0 }}
          initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 16 }}>
            <div style={{ width: 46, height: 1, overflow: 'hidden', flexShrink: 0, background: 'linear-gradient(to right,rgba(0,98,51,0.5),transparent)' }} />
            <span style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: 'clamp(9px,1vw,10px)',
              fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase',
              color: 'rgba(255,255,255,0.9)',
            }}>
              Royaume du Maroc · Secteur d'investissement
            </span>
          </motion.div>

          <motion.h1
            className="sd-hero-title"
            initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.82, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: 'clamp(2rem,4.2vw,3.6rem)',
              fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em',
              color: WHITE, textShadow: '0 2px 24px rgba(0,0,0,0.2)',
              margin: '0 0 8px',
            }}>
            {sector.name}
          </motion.h1>

          <motion.div
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            style={{
              height: 1, width: 60, marginBottom: 24,
              background: `linear-gradient(to right,${GREEN},transparent)`,
              transformOrigin: 'left',
            }} />

          <motion.p
            className="sd-hero-tagline"
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: 'clamp(13px,1.4vw,15.5px)', lineHeight: 1.82,
              color: 'rgba(255,255,255,0.88)', maxWidth: 500, marginBottom: 36,
              textShadow: '0 1px 4px rgba(0,0,0,0.12)',
            }}>
            {sector.tagline}
          </motion.p>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <div className="sd-hero-scroll-indicator" style={{
        position: 'absolute', right: 28, top: '45%', transform: 'translateY(-50%)',
        zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: 0.65,
      }}>
        <span style={{
          fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 600,
          letterSpacing: '0.38em', textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.75)', writingMode: 'vertical-lr',
        }}>Scroll</span>
        <div style={{
          position: 'relative', width: 1, height: 52, overflow: 'hidden',
          background: 'linear-gradient(to bottom,transparent,rgba(0,136,68,0.4),transparent)',
        }}>
          <div className="sd-scan" style={{ position: 'absolute', left: 0, right: 0, height: '40%', background: `linear-gradient(to bottom,${GREEN},rgba(0,136,68,0.5))` }} />
        </div>
      </div>
    </section>
  );
}

function OverviewSection({ sector }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section ref={ref} style={{
      padding: 'clamp(3rem,7vw,7rem) 0',
      background: WHITE, position: 'relative', overflow: 'hidden',
    }}>
      <div className="sd-noise" />
      <div style={{
        position: 'absolute', top: '10%', right: '-5%', width: '35%', aspectRatio: '1',
        borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.035) 0%,transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none',
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        {/* Responsive 2-col grid via className */}
        <div className="sd-overview-grid">

          {/* LEFT */}
          <div>

            <motion.h2
              initial={{ opacity: 0, y: 22 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.08, duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(1.5rem,3.5vw,3rem)',
                fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.025em',
                color: DARK, marginBottom: 20,
              }}>
              Présentation du{' '}
              <span style={{ color: GREEN }}>secteur</span>
            </motion.h2>

            <motion.div
              initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}}
              transition={{ delay: 0.2, duration: 0.55 }}
              style={{
                height: 2, width: 48, marginBottom: 26,
                background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left',
              }} />

            <motion.p
              initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.24 }}
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(13px,1.4vw,16px)', fontWeight: 400, lineHeight: 1.9,
                color: DARK, marginBottom: 32, textAlign: 'justify',
              }}>
              {sector.description}
            </motion.p>

            {sector.regions?.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.32 }}>
                <p style={{
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: 9.5, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase',
                  color: DARK, marginBottom: 12,
                }}>
                  Régions concernées
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {sector.regions.map(r => (
                    <Link key={r} to={ROUTES.REGIONS}
                      className="sd-region-pill"
                      style={{ textDecoration: 'none' }}>
                      <MapPin size={9} style={{ color: GREEN, opacity: 0.7 }} />
                      {r}
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* RIGHT — stat cards (responsive grid via className) */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 }}>
              <p style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 9.5, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase',
                color: DARK, marginBottom: 16,
              }}>
                Chiffres clés
              </p>
            </motion.div>

            <div className="sd-stats-grid">
              {(sector.stats && sector.stats.length > 0 ? sector.stats : []).map((stat, i) => (
                <motion.div
                  key={`${stat.label}-${i}`}
                  initial={{ opacity: 0, x: 20 }} animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.14 + i * 0.07, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="sd-stat-card">
                  <div style={{
                    position: 'absolute', left: 0, top: 0, bottom: 0, width: 2,
                    background: `linear-gradient(to bottom,transparent,${GREEN},transparent)`, opacity: 0.5,
                  }} />
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, fontWeight: 400, color: DARK, lineHeight: 1.5 }}>
                    {stat.label}
                  </span>
                  {stat.value != null ? (
                    <span style={{
                      fontFamily: "'DM Sans',sans-serif",
                      fontSize: 'clamp(1.2rem,2.2vw,1.9rem)', fontWeight: 600, lineHeight: 1,
                      background: `linear-gradient(135deg,#00a050 0%,${GREEN} 50%,#008844 100%)`,
                      WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                    }}>
                      {stat.value}
                    </span>
                  ) : (
                    <div className="sd-skeleton" style={{ height: 28, width: 80 }} />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Même contenu que la section Rapports de la page Incitations : cartes CMS, CTA « Découvrez » → /incitations, grille centrée. */
function IncitationsPublicationsSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section
      ref={ref}
      style={{
        padding: 'clamp(3rem,6vw,6rem) 0',
        background: '#ffffff',
        borderTop: '1px solid rgba(0,0,0,0.06)',
        position: 'relative',
      }}
    >
      <div className="sd-noise" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        <Kicker inView={inView}>Documentation officielle</Kicker>
        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 'clamp(1.5rem,3vw,2.7rem)',
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: '-0.025em',
            color: DARK,
            marginBottom: 8,
          }}
        >
          Incitations & <span style={{ color: GREEN }}>publications</span>
        </motion.h2>
        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ delay: 0.18, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{
            height: 1,
            width: 52,
            marginBottom: 28,
            background: `linear-gradient(to right,${GREEN},transparent)`,
            transformOrigin: 'left',
          }}
          aria-hidden
        />
        <RapportsCarousel ctaMode="discover" discoverTo={ROUTES.INCITATIONS} centerTrack />
      </div>
    </section>
  );
}

function OpportunitiesSection({ sector }) {
  const ref = useRef(null);
  const sectorId = sector?.secteurId;

  return (
    <section ref={ref} style={{
      padding: 'clamp(3rem,6vw,6rem) 0',
      background: WHITE, position: 'relative',
      borderTop: '1px solid rgba(0,0,0,0.06)',
    }}>
      <style>{OPPORTUNITES_CSS}</style>
      <div className="sd-noise" />
      <div style={{
        position: 'absolute', top: '20%', left: '-5%', width: '30%', aspectRatio: '1',
        borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.03) 0%,transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none',
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        {/* Responsive opportunities header */}
        <div className="sd-opp-header">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}>
              <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
              </div>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: DARK }}>
              BANQUE DE PROJETS
              </span>
            </div>
            <h2 style={{
              fontFamily: "'DM Sans',sans-serif",
              fontSize: 'clamp(1.5rem,3vw,2.7rem)',
              fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.025em', color: DARK,
            }}>
              Opportunités d'<span style={{ color: GREEN }}>investissement</span>
            </h2>
          </div>
          <Link to={ROUTES.OPPORTUNITES}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '10px 22px', borderRadius: 100, textDecoration: 'none',
              border: `1px solid ${GREEN_DIM}`, background: GREEN_SOFT,
              fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, fontWeight: 600,
              letterSpacing: '0.1em', textTransform: 'uppercase', color: GREEN,
              transition: 'all 0.2s', alignSelf: 'flex-start',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,98,51,0.4)'; e.currentTarget.style.background = GREEN_MED; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = GREEN_DIM; e.currentTarget.style.background = GREEN_SOFT; }}>
            Voir tout <ArrowUpRight size={13} />
          </Link>
        </div>

        {sectorId ? (
          <FilteredProjectsSection fixedSectorId={sectorId} mode="sector" />
        ) : (
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: DARK, lineHeight: 1.6, textAlign: 'center', margin: 0 }}>
            Aucune opportunité pour le moment.
          </p>
        )}
      </div>
    </section>
  );
}

function EcosystemSection({ sector }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  if (!sector.ecosystem) return null;

  const { zones, partners, incentives } = sector.ecosystem;
  const groups = [
    { title: 'Zones & Pôles', items: zones, Icon: MapPin },
    { title: 'Partenaires & Acteurs', items: partners, Icon: Globe },
    { title: 'Incitations clés', items: incentives, Icon: TrendingUp },
  ].filter(g => g.items?.length);

  return (
    <section ref={ref} style={{
      padding: 'clamp(3rem,6vw,6rem) 0',
      background: '#ffffff',
      borderTop: '1px solid rgba(0,0,0,0.06)',
      position: 'relative',
    }}>
      <div className="sd-noise" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        <Kicker inView={inView}>Écosystème & Dispositifs</Kicker>
        <motion.h2
          initial={{ opacity: 0, y: 22 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.08 }}
          style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 'clamp(1.5rem,3vw,2.7rem)',
            fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.025em',
            color: DARK, marginBottom: 40,
          }}>
          Un environnement <span style={{ color: GREEN }}>favorable à l'investissement</span>
        </motion.h2>

        {/* Responsive eco grid */}
        <div className="sd-eco-grid">
          {groups.map((group, gi) => (
            <motion.div
              key={group.title}
              initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: gi * 0.12, duration: 0.6 }}
              className="sd-eco-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 18 }}>
                <span style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <group.Icon size={15} style={{ color: GREEN }} />
                </span>
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: DARK }}>
                  {group.title}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {group.items.map((item, ii) => (
                  <div key={ii} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(0,98,51,0.4)', flexShrink: 0 }} />
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: DARK, lineHeight: 1.5 }}>{item}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RelatedSectors({ sector, allSectors }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const navigate = useNavigate();
  const related = allSectors?.filter(s => s.slug !== sector.slug) || [];
  if (!related.length) return null;

  return (
    <section ref={ref} style={{
      padding: 'clamp(3rem,6vw,6rem) 0',
      background: WHITE,
      borderTop: '1px solid rgba(0,0,0,0.06)',
      position: 'relative',
    }}>
      <div className="sd-noise" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        {/* Responsive related sectors header */}
        <div className="sd-related-header">
          <div>
            <Kicker inView={inView}>Explorer d'autres secteurs</Kicker>
            <motion.h2
              initial={{ opacity: 0, y: 22 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.08 }}
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(1.4rem,3vw,2.5rem)',
                fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', color: DARK,
              }}>
              Filières <span style={{ color: GREEN }}>connexes</span>
            </motion.h2>
          </div>
          <Link to={ROUTES.SECTEURS}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none',
              fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, fontWeight: 600,
              letterSpacing: '0.1em', textTransform: 'uppercase', color: GREEN,
              transition: 'opacity 0.2s', flexShrink: 0,
            }}
            onMouseEnter={e => { e.currentTarget.style.opacity = '0.7'; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}>
            Tous les secteurs <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* Scrollable pill strip */}
        {allSectors?.length > 0 && (
          <div style={{ overflowX: 'auto', paddingBottom: 8, marginBottom: 28 }} className="sd-scroll">
            <div style={{ display: 'flex', gap: 8, width: 'max-content' }}>
              {allSectors.map(s => (
                <button
                  key={s.slug} type="button"
                  onClick={() => navigate(ROUTES.SECTEUR ? ROUTES.SECTEUR(s.slug) : `/secteurs/${s.slug}`)}
                  className="sd-region-pill"
                  style={{
                    background: s.slug === sector.slug ? GREEN_SOFT : 'transparent',
                    borderColor: s.slug === sector.slug ? 'rgba(0,98,51,0.3)' : 'rgba(0,0,0,0.1)',
                    color: s.slug === sector.slug ? GREEN : '#0f172a',
                  }}>
                  <Zap size={9} style={{ color: GREEN, opacity: 0.6 }} />
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Responsive related cards grid */}
        <div className="sd-related-grid">
          {related.map((s, i) => {
            const Icon = s.icon || LayoutGrid;
            return (
              <motion.button
                key={s.slug}
                initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.07 }}
                onClick={() => navigate(ROUTES.SECTEUR ? ROUTES.SECTEUR(s.slug) : `/secteurs/${s.slug}`)}
                className="sd-related-card"
                style={{ width: '100%' }}>
                <span style={{
                  width: 34, height: 34, borderRadius: 10,
                  background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 13,
                }}>
                  <Icon size={15} style={{ color: GREEN }} />
                </span>
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1rem', fontWeight: 600, color: DARK, display: 'block', marginBottom: 6, lineHeight: 1.3 }}>
                  {s.name}
                </span>
                {s.tagline && (
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, color: DARK, display: 'block', lineHeight: 1.5, marginBottom: 12 }}>
                    {s.tagline.slice(0, 55)}{s.tagline.length > 55 ? '…' : ''}
                  </span>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 10, height: 1, background: `linear-gradient(to right,${GREEN},transparent)` }} />
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: DARK }}>Explorer</span>
                  <ArrowUpRight size={10} style={{ color: GREEN, opacity: 0.6 }} />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CTABanner() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section ref={ref} style={{
      padding: 'clamp(2.5rem,5vw,5rem) 0',
      background: '#ffffff',
      borderTop: '1px solid rgba(0,0,0,0.06)',
      position: 'relative',
    }}>
      <div className="sd-noise" />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'relative', overflow: 'hidden',
            padding: 'clamp(2rem,5vw,4rem)', borderRadius: 24,
            border: '1px solid rgba(0,98,51,0.18)',
            background: `linear-gradient(135deg,rgba(0,98,51,0.05) 0%,${WHITE} 50%,rgba(0,98,51,0.03) 100%)`,
            boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
          }}>
          {/* Corner ornaments */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: 80, height: 80, opacity: 0.5, pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', top: 16, left: 16, width: 24, height: 1.5, background: GREEN }} />
            <div style={{ position: 'absolute', top: 16, left: 16, width: 1.5, height: 24, background: GREEN }} />
          </div>
          <div style={{ position: 'absolute', bottom: 0, right: 0, width: 80, height: 80, opacity: 0.5, pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', bottom: 16, right: 16, width: 24, height: 1.5, background: GREEN }} />
            <div style={{ position: 'absolute', bottom: 16, right: 16, width: 1.5, height: 24, background: GREEN }} />
          </div>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 60% 80% at 20% 50%,rgba(0,98,51,0.03) 0%,transparent 60%)', pointerEvents: 'none' }} />

          {/* Responsive CTA inner */}
          <div className="sd-cta-inner">
            <div style={{ position: 'relative', zIndex: 1 }}>
              <p style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 10, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase',
                color: 'rgba(0,98,51,0.55)', marginBottom: 10,
              }}>
                Votre prochain investissement au Maroc
              </p>
              <h3 style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(1.25rem,2.5vw,2.3rem)',
                fontWeight: 700, lineHeight: 1.15, letterSpacing: '-0.025em',
                color: DARK, maxWidth: 500,
              }}>
                Prenez contact avec nos experts pour{' '}
                <span style={{ color: GREEN }}>concrétiser votre projet</span>
              </h3>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, position: 'relative', zIndex: 1 }}>
              <Link to={ROUTES.CONTACT}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '13px 28px', borderRadius: 100, textDecoration: 'none',
                  background: `linear-gradient(135deg,${GREEN} 0%,#004d20 100%)`,
                  color: WHITE, fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, fontWeight: 700,
                  boxShadow: '0 4px 24px rgba(0,98,51,0.28)', transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 36px rgba(0,98,51,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 24px rgba(0,98,51,0.28)'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                Nous contacter <ArrowUpRight size={15} />
              </Link>
              <Link to={ROUTES.GUIDE_PARCOURS}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '13px 28px', borderRadius: 100, textDecoration: 'none',
                  border: '1px solid rgba(0,98,51,0.25)', background: GREEN_SOFT,
                  color: GREEN, fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, fontWeight: 600,
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,98,51,0.45)'; e.currentTarget.style.background = GREEN_MED; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(0,98,51,0.25)'; e.currentTarget.style.background = GREEN_SOFT; }}>
                Guide d'investissement
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function SectorDetailLayout({ sector, allSectors }) {
  if (!sector) return null;

  return (
    <>
      <style>{CSS}</style>
      <div style={{ background: WHITE, minHeight: '100vh', color: DARK }}>
        <SectorHero        sector={sector} />
        <OverviewSection   sector={sector} />
        <OpportunitiesSection sector={sector} />
        <EcosystemSection  sector={sector} />
        
        <CercleSection currentSectorSlug={sector?.slug} />
        <IncitationsPublicationsSection />
      </div>
    </>
  );
}