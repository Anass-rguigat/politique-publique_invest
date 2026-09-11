import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight, MapPin, TrendingUp, Globe, Zap, Building2,
  ChevronRight, ChevronLeft, Info,
} from 'lucide-react';
import { ROUTES } from '../../config/paths';
import { fetchRegionEnChiffresRegionPage } from '../../api/contentApi';
import { useApiSectorsRegions } from '../../context/ApiSectorsRegionsContext';
import { usePortailRefresh } from '../../hooks/usePortailRefresh';
import { slugifySecteurLabel } from '../../utils/regionAtoutsFallbackSectors';
import MoroccoMapReal from '../common/MoroccoMapReal';
import { FilteredProjectsSection } from '../../features/opportunities/components/FilteredProjectsSection';
import { OPPORTUNITES_CSS } from '../../features/opportunities/opportunitesStyles';

const GREEN       = '#006233';
const GREEN_DIM   = 'rgba(0,98,51,0.18)';
const GREEN_SOFT  = 'rgba(0,98,51,0.08)';
const GREEN_MED   = 'rgba(0,98,51,0.12)';
const DARK        = '#0f172a';
const DARK_MID    = '#0f172a';
const DARK_DIM    = 'rgba(15,23,42,0.28)';
const DARK_05     = 'rgba(15,23,42,0.05)';
const WHITE       = '#ffffff';

const SECTOR_IMAGES = {
  'Automobile':             'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=700&q=80',
  'Textile':                'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=700&q=80',
  'Logistique':             'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=700&q=80',
  'Énergies renouvelables': 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=700&q=80',
  'Énergie':                'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=700&q=80',
  'Énergie solaire':        'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=700&q=80',
  'Énergie éolienne':       'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=700&q=80',
  'Agroalimentaire':        'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=700&q=80',
  'Agriculture':            'https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=700&q=80',
  'Tourisme':               'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=700&q=80',
  'Mines':                  'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=700&q=80',
  'Phosphates':             'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=700&q=80',
  'Artisanat':              'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=700&q=80',
  'Industrie':              'https://images.unsplash.com/photo-1565689157206-0fddef7589a2?w=700&q=80',
  'Services':               'https://images.unsplash.com/photo-1497366216548-37526070297c?w=700&q=80',
  'Numérique':              'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=700&q=80',
  'Aéronautique':           'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=700&q=80',
  'Finance':                'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=700&q=80',
  'Tech':                   'https://images.unsplash.com/photo-1518770660439-4636190af475?w=700&q=80',
  'Immobilier':             'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=700&q=80',
  'Pêche':                  'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=700&q=80',
  'Élevage':                'https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=700&q=80',
};

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes rd-shimmer { from{background-position:0% center} to{background-position:300% center} }
.rd-gold {
  background:linear-gradient(110deg,#004d20 0%,#006233 20%,#00a050 38%,#008844 52%,#006233 70%,#00b859 84%,#004d20 100%);
  background-size:300% auto;
  -webkit-background-clip:text;-webkit-text-fill-color:transparent;
  background-clip:text;animation:rd-shimmer 9s linear infinite;
}
@keyframes rd-scan { from{top:-2px} to{top:calc(100% + 2px)} }
.rd-scan { animation:rd-scan 3.2s ease-in-out infinite; }
@keyframes rd-pulse {
  0%{box-shadow:0 0 0 0 rgba(0,98,51,0.4)}
  70%{box-shadow:0 0 0 8px rgba(0,98,51,0)}
  100%{box-shadow:0 0 0 0 rgba(0,98,51,0)}
}
.rd-pulse { animation:rd-pulse 2.4s ease-out infinite; }
.rd-noise {
  position:absolute;inset:0;pointer-events:none;z-index:0;opacity:.025;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size:128px;
}

.rd-arrow-btn {
  width:40px;height:40px;border-radius:50%;
  border:1px solid rgba(0,0,0,0.1);background:#ffffff;
  display:flex;align-items:center;justify-content:center;
  color:#0f172a;cursor:pointer;
  transition:background .2s,border-color .2s,transform .15s;flex-shrink:0;
}
.rd-arrow-btn:hover{background:rgba(0,0,0,.06);border-color:rgba(0,0,0,.2);transform:scale(1.08);}
.rd-arrow-btn:active{transform:scale(0.96);}

.rd-opp-card {
  transition:border-color .25s,box-shadow .25s,transform .25s;
  background:#ffffff;border:1px solid rgba(0,0,0,0.07);
  border-radius:16px;position:relative;overflow:hidden;cursor:pointer;
}
.rd-opp-card:hover{border-color:rgba(0,98,51,0.3);box-shadow:0 12px 40px rgba(0,0,0,0.08),0 0 0 1px rgba(0,98,51,0.08);transform:translateY(-3px);}

@media(min-width:720px){ .op-modal-2col{grid-template-columns:1fr 300px !important;} }
.op-modal-ov{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:clamp(16px,4vw,40px);background:rgba(15,23,42,.52);backdrop-filter:blur(14px);}
.op-modal-box{width:100%;max-width:960px;height:92vh;max-height:92vh;border-radius:26px;background:#fff;border:1px solid rgba(0,0,0,.09);box-shadow:0 48px 120px rgba(0,0,0,.15);overflow:hidden;display:flex;flex-direction:column;position:relative;}
.op-modal-scroll{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;}

.rd-sector-card {
  border-radius:18px;overflow:hidden;border:1px solid rgba(0,0,0,0.07);
  box-shadow:0 4px 16px rgba(0,0,0,0.06);
  transition:transform .35s cubic-bezier(0.22,1,0.36,1),box-shadow .35s,border-color .25s;
  cursor:default;position:relative;
}
.rd-sector-card:hover{transform:translateY(-5px);box-shadow:0 20px 48px rgba(0,0,0,0.13),0 0 0 1px rgba(0,98,51,0.18);border-color:rgba(0,98,51,0.25);}
.rd-sector-card:hover .rd-sector-img{transform:scale(1.07);filter:brightness(0.55) saturate(1.2);}
.rd-sector-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(0.48) saturate(1.1);transition:transform .7s cubic-bezier(0.22,1,0.36,1),filter .5s ease;}

@keyframes rd-skeleton-pulse{0%,100%{opacity:0.4}50%{opacity:0.8}}
.rd-skeleton{background:linear-gradient(90deg,rgba(0,0,0,0.06) 25%,rgba(0,0,0,0.1) 50%,rgba(0,0,0,0.06) 75%);background-size:200% 100%;animation:rd-skeleton-pulse 1.5s ease-in-out infinite;border-radius:6px;}

.rd-stat-card{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:16px 20px;border-radius:14px;border:1px solid rgba(0,0,0,0.07);background:#ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.04);transition:border-color .2s,box-shadow .2s,transform .2s;position:relative;overflow:hidden;}
.rd-stat-card:hover{border-color:rgba(0,98,51,0.25);box-shadow:0 8px 24px rgba(0,0,0,0.07);transform:translateY(-2px);}

.rd-eco-card{padding:24px;border-radius:18px;border:1px solid rgba(0,0,0,0.07);background:#ffffff;box-shadow:0 2px 12px rgba(0,0,0,0.04);transition:border-color .22s,box-shadow .22s,transform .22s;}
.rd-eco-card:hover{border-color:rgba(0,98,51,0.22);box-shadow:0 12px 36px rgba(0,0,0,0.08);transform:translateY(-3px);}

/* ── Chiffres grid ── */
.rd-chiffres-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px;
}
@media(max-width:480px){
  .rd-chiffres-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
}
@media(min-width:481px) and (max-width:768px){
  .rd-chiffres-grid { grid-template-columns: repeat(3, 1fr); gap: 12px; }
}
@media(min-width:769px) and (max-width:1100px){
  .rd-chiffres-grid { grid-template-columns: repeat(4, 1fr); }
}
@media(min-width:1101px){
  .rd-chiffres-grid { grid-template-columns: repeat(5, 1fr); }
}

.rd-chiffre-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0;
  padding: clamp(14px,2vw,22px) clamp(10px,1.5vw,16px);
  border-radius: 16px;
  border: 1px solid rgba(0,98,51,0.1);
  background: #ffffff;
  text-align: center;
  min-height: 100px;
  position: relative;
  overflow: hidden;
  transition: border-color .22s, box-shadow .22s, transform .22s;
  width: 100%;
  box-sizing: border-box;
}
.rd-chiffre-item::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(to right, #006233, #00a050);
  opacity: 0.6;
}
.rd-chiffre-item:hover {
  border-color: rgba(0,98,51,0.28);
  box-shadow: 0 8px 28px rgba(0,98,51,0.08);
  transform: translateY(-3px);
}

/* ── Overview grid ── */
.rd-overview-grid {
  display: grid;
  grid-template-columns: minmax(0,1.2fr) minmax(0,0.8fr);
  gap: clamp(2rem,5vw,6rem);
  align-items: start;
}
@media(max-width:768px){
  .rd-overview-grid { grid-template-columns: 1fr; gap: 2rem; }
}

/* ── Hero ── */
.rd-hero-section{position:relative;min-height:55vh;display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden;}

@media(max-width:768px){
  .rd-hero-content { padding: 8rem 1.5rem 3rem !important; }
  .rd-hero-title { font-size: clamp(1.6rem,6vw,2.2rem) !important; }
  .rd-hero-tagline { font-size: 14px !important; max-width: 100% !important; }
  .rd-hero-scroll { display: none !important; }
}

/* ── Sectors grid ── */
.rd-sectors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(clamp(160px,22%,280px),1fr));
  gap: 16px;
}
@media(max-width:480px){
  .rd-sectors-grid { grid-template-columns: repeat(2,1fr); gap:10px; }
}

/* ── Eco grid ── */
.rd-eco-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px,1fr));
  gap: 18px;
}
@media(max-width:640px){
  .rd-eco-grid { grid-template-columns: 1fr; }
}

/* ── Section / inner ── */
.rd-section { padding: clamp(3rem,6vw,6rem) 0; }
.rd-inner { max-width:1360px; margin:0 auto; padding:0 clamp(1.25rem,5vw,3.5rem); position:relative; z-index:1; }

/* ── Map wrapper — SMALLER on mobile ── */
.rd-map-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
}
@media(max-width:600px){
  .rd-map-wrap {
    max-width: 260px;   /* ← smaller on mobile so full map is visible */
  }
}
@media(min-width:601px) and (max-width:900px){
  .rd-map-wrap {
    max-width: 320px;
  }
}

.rd-explorer-map { width:100%; max-width:100%; height:auto; display:block; }

/* ── Scrollbar ── */
.rd-scroll::-webkit-scrollbar{height:3px;}
.rd-scroll::-webkit-scrollbar-thumb{background:rgba(0,98,51,0.2);border-radius:3px;}

.rd-chiffres-nav{width:36px;height:36px;border-radius:50%;border:1px solid rgba(0,0,0,0.1);background:#ffffff;display:flex;align-items:center;justify-content:center;color:#0f172a;cursor:pointer;transition:background .2s,border-color .2s,transform .15s;box-shadow:0 2px 8px rgba(0,0,0,0.06);}
.rd-chiffres-nav:hover{background:rgba(0,98,51,0.08);border-color:rgba(0,98,51,0.25);color:#006233;}
.rd-chiffres-nav:disabled{opacity:0.4;cursor:not-allowed;transform:none;}
`;

/* ── Kicker ── */
function Kicker({ children, animate, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={animate ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}
    >
      <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
        <div className="rd-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: `linear-gradient(to right,transparent,${GREEN},transparent)` }} />
      </div>
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: DARK }}>
        {children}
      </span>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   1. RegionHero
══════════════════════════════════════════════════════════════════ */
function RegionHero({ region }) {
  const { scrollY } = useScroll();
  const imgY    = useTransform(scrollY, [0, 600], [0, 90]);
  const opacity = useTransform(scrollY, [0, 380], [1, 0]);
  const y       = useTransform(scrollY, [0, 380], [0, -36]);
  const heroImg = region.heroImage || '';

  return (
    <section className="rd-hero-section">
      <motion.div style={{
        position: 'absolute', inset: '-10%', y: imgY,
        backgroundImage: heroImg ? `url(${heroImg})` : 'linear-gradient(135deg,#0f172a,#1e3a2f)',
        backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 0,
      }} />
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(5,12,22,0.42)', zIndex: 1 }} />
      <div style={{ position: 'absolute', inset: 0, zIndex: 2, background: 'linear-gradient(to right,rgba(5,12,22,0.35) 0%,transparent 55%)' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, zIndex: 10, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.7) 20%,rgba(0,98,51,0.35) 50%,rgba(0,98,51,0.7) 80%,transparent)' }} />
      <div className="rd-noise" style={{ zIndex: 3 }} />

      <div className="rd-hero-content" style={{
        position: 'relative', zIndex: 10,
        minHeight: '58vh', display: 'flex', alignItems: 'center',
        padding: 'clamp(9rem,18vh,14rem) clamp(2rem,6vw,4rem) clamp(4rem,8vh,6rem)',
        boxSizing: 'border-box',
      }}>
        <motion.div
          style={{ position: 'relative', opacity, y, width: '100%', maxWidth: 1360, margin: 0 }}
          initial={{ opacity: 0, y: 32 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 16 }}>
            <div style={{ width: 46, height: 1, background: 'linear-gradient(to right,rgba(0,98,51,0.5),transparent)', flexShrink: 0 }} />
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)' }}>
              Royaume du Maroc · Région d'investissement
            </span>
          </motion.div>

          <motion.h1
            className="rd-hero-title"
            initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.82, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2rem,4.2vw,3.6rem)', fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em', color: WHITE, textShadow: '0 2px 24px rgba(0,0,0,0.2)', margin: '0 0 8px' }}>
            {region.name}
          </motion.h1>

          <motion.div
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            style={{ height: 1, width: 60, marginBottom: 24, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }} />

          <motion.p
            className="rd-hero-tagline"
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px,1.4vw,15.5px)', lineHeight: 1.82, color: 'rgba(255,255,255,0.88)', maxWidth: 500, marginBottom: 36, textShadow: '0 1px 4px rgba(0,0,0,0.12)' }}>
            {region.tagline}
          </motion.p>
        </motion.div>
      </div>

      <div className="rd-hero-scroll" style={{ position: 'absolute', right: 28, top: '45%', transform: 'translateY(-50%)', zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, opacity: 0.65 }}>
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: '0.38em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.75)', writingMode: 'vertical-lr' }}>Scroll</span>
        <div style={{ position: 'relative', width: 1, height: 52, overflow: 'hidden', background: 'linear-gradient(to bottom,transparent,rgba(0,136,68,0.4),transparent)' }}>
          <div className="rd-scan" style={{ position: 'absolute', left: 0, right: 0, height: '40%', background: `linear-gradient(to bottom,${GREEN},rgba(0,136,68,0.5))` }} />
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   2. OverviewSection
══════════════════════════════════════════════════════════════════ */
function OverviewSection({ region }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section ref={ref} className="rd-section" style={{ background: WHITE, position: 'relative', overflow: 'hidden' }}>
      <div className="rd-noise" />
      <div style={{ position: 'absolute', top: '10%', right: '-5%', width: '35%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.04) 0%,transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
      <div className="rd-inner">
        <div className="rd-overview-grid">
          <div>
            <motion.h2
              initial={{ opacity: 0, y: 22 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.08, duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
              style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.6rem,3.5vw,3rem)', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.025em', color: DARK, marginBottom: 20 }}>
              Présentation de la{' '}
              <span style={{ color: GREEN }}>région</span>
            </motion.h2>
            <motion.div
              initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}}
              transition={{ delay: 0.2, duration: 0.55 }}
              style={{ height: 2, width: 48, marginBottom: 26, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }} />
            <motion.p
              initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.24 }}
              style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 'clamp(14px,1.4vw,16px)',
                fontWeight: 400,
                lineHeight: 1.9,
                color: DARK,
                marginBottom: 32,
                maxWidth: 760,
                textAlign: 'justify',
                textWrap: 'pretty',
                overflowWrap: 'anywhere',
                hyphens: 'auto',
              }}>
              {region.description}
            </motion.p>
          </div>

          <div>
            <motion.div initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ delay: 0.1 }}>
              <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, fontWeight: 700, letterSpacing: '0.28em', textTransform: 'uppercase', color: DARK, marginBottom: 16 }}>
                Chiffres clés
              </p>
            </motion.div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(region.stats && region.stats.length > 0 ? region.stats : []).map((stat, i) => (
                <motion.div
                  key={`${stat.label}-${i}`}
                  initial={{ opacity: 0, x: 20 }} animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.14 + i * 0.07, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="rd-stat-card">
                  <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, background: `linear-gradient(to bottom,transparent,${GREEN},transparent)`, opacity: 0.5 }} />
                  <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12.5, fontWeight: 400, color: DARK, lineHeight: 1.5 }}>{stat.label}</span>
                  {stat.value != null ? (
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.35rem,2.2vw,1.9rem)', fontWeight: 600, lineHeight: 1, background: `linear-gradient(135deg,#00a050 0%,${GREEN} 50%,#008844 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                      {stat.value}
                    </span>
                  ) : (
                    <div className="rd-skeleton" style={{ height: 28, width: 80 }} />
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

/* ══════════════════════════════════════════════════════════════════
   RegionEnChiffresSection
══════════════════════════════════════════════════════════════════ */
function RegionEnChiffresSection({ region }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const [stats, setStats] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [errorStats, setErrorStats] = useState(null);
  const retryDoneRef = useRef(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    if (!region?.regionId) { setStats([]); return; }
    let cancelled = false;
    retryDoneRef.current = false;
    setLoadingStats(true);
    setErrorStats(null);
    const loadStats = () => {
      fetchRegionEnChiffresRegionPage(region.regionId)
        .then((data) => {
          if (cancelled) return;
          const list = Array.isArray(data) ? data : [];
          setStats(list);
          if (list.length === 0 && !retryDoneRef.current) {
            retryDoneRef.current = true;
            setTimeout(() => {
              if (cancelled) return;
              setLoadingStats(true);
              fetchRegionEnChiffresRegionPage(region.regionId)
                .then((data2) => { if (!cancelled) setStats(Array.isArray(data2) ? data2 : []); })
                .catch(() => { if (!cancelled) setStats([]); })
                .finally(() => { if (!cancelled) setLoadingStats(false); });
            }, 1200);
          }
        })
        .catch((e) => { if (!cancelled) { setErrorStats(e?.message || 'Erreur chargement'); setStats([]); } })
        .finally(() => { if (!cancelled) setLoadingStats(false); });
    };
    loadStats();
    return () => { cancelled = true; };
  }, [region?.regionId]);

  usePortailRefresh(() => {
    if (!region?.regionId) return;
    setLoadingStats(true);
    fetchRegionEnChiffresRegionPage(region.regionId)
      .then((data) => { setStats(Array.isArray(data) ? data : []); })
      .catch(() => { setStats([]); })
      .finally(() => setLoadingStats(false));
  });

  const INITIAL_COUNT = 10;
  const displayed = showAll ? stats : stats.slice(0, INITIAL_COUNT);
  const hasMore = stats.length > INITIAL_COUNT;

  if (loadingStats) {
    return (
      <section ref={ref} className="rd-section" style={{ background: '#f8faf9', position: 'relative', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <div className="rd-noise" />
        <div className="rd-inner" style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: DARK }}>Chargement des données…</span>
        </div>
      </section>
    );
  }

  if (stats.length === 0) {
    return (
      <section ref={ref} className="rd-section" style={{ background: '#f8faf9', position: 'relative', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
        <div className="rd-noise" />
        <div className="rd-inner" style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: DARK }}>
            Aucun indicateur disponible{errorStats ? ` (${errorStats})` : ''}.
          </span>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} className="rd-section" style={{ background: '#f8faf9', position: 'relative', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
      <div className="rd-noise" />
      <div className="rd-inner">
        <div style={{ textAlign: 'center', marginBottom: 'clamp(24px,4vw,40px)' }}>
          <motion.h2
            initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,2.8vw,2.25rem)', fontWeight: 700, letterSpacing: '-0.02em', color: DARK, marginBottom: 12 }}>
            La région{' '}
            <span style={{ color: GREEN }}>{region?.name || ''}</span>{' '}
            en chiffres
          </motion.h2>
        </div>

        <div className="rd-chiffres-grid">
          {displayed.map((stat, i) => (
            <motion.div
              key={stat.id || i}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.1 + Math.min(i, 12) * 0.035, ease: [0.22, 1, 0.36, 1] }}
              className="rd-chiffre-item"
            >
              <div style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: stat.value && stat.value.length > 18
                  ? 'clamp(0.72rem,1.2vw,0.95rem)'
                  : stat.value && stat.value.length > 12
                  ? 'clamp(0.85rem,1.5vw,1.1rem)'
                  : stat.value && stat.value.length > 8
                  ? 'clamp(0.95rem,1.7vw,1.25rem)'
                  : 'clamp(1.1rem,2vw,1.55rem)',
                fontWeight: 700,
                lineHeight: 1.2,
                marginBottom: 8,
                background: `linear-gradient(135deg,#00a050 0%,${GREEN} 60%,#004d20 100%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                width: '100%',
                textAlign: 'center',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
              }}>
                {stat.value}
              </div>
              <div style={{ width: 28, height: 1.5, background: `linear-gradient(to right,${GREEN},rgba(0,98,51,0.2))`, borderRadius: 2, marginBottom: 8, flexShrink: 0 }} />
              <div style={{
                fontFamily: "'DM Sans',sans-serif",
                fontSize: stat.label && stat.label.length > 30
                  ? 'clamp(9px,0.85vw,10.5px)'
                  : stat.label && stat.label.length > 20
                  ? 'clamp(10px,0.95vw,11.5px)'
                  : 'clamp(11px,1.1vw,13px)',
                fontWeight: 500,
                color: DARK,
                lineHeight: 1.4,
                width: '100%',
                textAlign: 'center',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
              }}>
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {hasMore && (
          <motion.div
            initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.4 }}
            style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
            <button
              type="button"
              onClick={() => setShowAll(v => !v)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '10px 24px', borderRadius: 100,
                border: `1px solid ${GREEN_DIM}`, background: GREEN_SOFT,
                fontFamily: "'DM Sans',sans-serif",
                fontSize: 12, fontWeight: 600,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                color: GREEN, cursor: 'pointer', transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = GREEN_MED; e.currentTarget.style.borderColor = 'rgba(0,98,51,0.35)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = GREEN_SOFT; e.currentTarget.style.borderColor = GREEN_DIM; }}
            >
              {showAll
                ? <><ChevronLeft size={14} style={{ transform: 'rotate(90deg)' }} /> Voir moins</>
                : <>Voir tous les {stats.length} indicateurs <ChevronRight size={14} /></>
              }
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* ── Sector card ── */
function RegionSectorCard({ sector, imageUrl, index }) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = !!imageUrl && !imageFailed;
  const textColor = hasImage ? WHITE : DARK;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="rd-sector-card"
      style={{ aspectRatio: '4/3', background: hasImage ? 'transparent' : DARK_05 }}>
      {hasImage ? (
        <>
          <img className="rd-sector-img" src={imageUrl} alt={sector} onError={() => setImageFailed(true)} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(5,12,22,0.95) 0%,rgba(5,12,22,0.45) 48%,rgba(5,12,22,0.06) 75%,transparent 100%)', pointerEvents: 'none' }} />
        </>
      ) : (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: DARK_05, fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: DARK }}>
          Sans image
        </div>
      )}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '16px 18px 20px', zIndex: 2 }}>
        <div style={{ width: 24, height: 1.5, background: `linear-gradient(to right,${GREEN},transparent)`, marginBottom: 9 }} />
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1rem,1.4vw,1.2rem)', fontWeight: 600, color: textColor, display: 'block', lineHeight: 1.25, textShadow: hasImage ? '0 1px 4px rgba(0,0,0,0.4)' : 'none', marginBottom: 5 }}>
          {sector}
        </span>
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '0.25em', textTransform: 'uppercase', color: hasImage ? 'rgba(0,160,80,0.75)' : DARK }}>
          Secteur clé
        </span>
      </div>
      <div style={{ position: 'absolute', top: 13, left: 13, zIndex: 2 }}>
        <span className="rd-pulse" style={{ display: 'block', width: 5.5, height: 5.5, borderRadius: '50%', background: GREEN, opacity: 0.85 }} />
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   3. AtoutsSection
══════════════════════════════════════════════════════════════════ */
function AtoutsSection({ region }) {
  const { secteursContentRaw = [] } = useApiSectorsRegions();
  const sectorsFromApi = region?.sectors || [];
  const loading = region && region.sectors == null;

  const cmsSectorsSorted = [...secteursContentRaw]
    .map((c) => (c.title || '').trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));

  let sectorsToShow = [];
  if (!loading) {
    if (sectorsFromApi.length > 0) {
      sectorsToShow = sectorsFromApi;
    } else if (cmsSectorsSorted.length > 0) {
      sectorsToShow = cmsSectorsSorted;
    }
  }

  const sectorsLength = sectorsToShow.length;

  return (
    <section className="rd-section" style={{ background: WHITE, position: 'relative', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
      <div className="rd-noise" />
      <div className="rd-inner">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 36 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}>
              <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
              </div>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: DARK }}>
                Atouts & Spécialités
              </span>
            </div>
            <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,3vw,2.5rem)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', color: DARK }}>
              Domaines de{' '}<span style={{ color: GREEN }}>spécialisation</span>
            </h2>
          </div>
          {sectorsLength > 0 && !loading && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8, border: `1px solid ${GREEN_DIM}`, background: GREEN_SOFT, fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, color: GREEN, letterSpacing: '0.08em' }}>
              <Zap size={11} />{sectorsLength} secteur{sectorsLength > 1 ? 's' : ''} clé{sectorsLength > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {loading ? (
          <div className="rd-sectors-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} style={{ borderRadius: 16, overflow: 'hidden', border: `1px solid ${DARK_05}`, aspectRatio: '4/3', background: DARK_05 }} />
            ))}
          </div>
        ) : sectorsLength > 0 ? (
          <div className="rd-sectors-grid">
            {sectorsToShow.map((sector, i) => (
              <Link
                key={`${sector}-${i}`}
                to={ROUTES.SECTEUR(slugifySecteurLabel(sector))}
                style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
              >
                <RegionSectorCard
                  sector={sector}
                  imageUrl={region?.sectorImages?.[sector] || null}
                  index={i}
                />
              </Link>
            ))}
          </div>
        ) : (
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: DARK, lineHeight: 1.6, textAlign: 'center', margin: 0 }}>
            Aucun secteur renseigné pour cette région.
          </p>
        )}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   4. OpportunitiesSection
══════════════════════════════════════════════════════════════════ */
function OpportunitiesSection({ region }) {
  const regionId = region?.regionId;

  return (
    <section className="rd-section" style={{ background: '#f8faf9', position: 'relative', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
      <style>{OPPORTUNITES_CSS}</style>
      <div className="rd-noise" />
      <div style={{ position: 'absolute', top: '20%', left: '-5%', width: '30%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.03) 0%,transparent 70%)', filter: 'blur(60px)', pointerEvents: 'none' }} />
      <div className="rd-inner">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 40 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}>
              <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
              </div>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: DARK }}>
                BANQUE DE PROJETS
              </span>
            </div>
            <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,3vw,2.7rem)', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.025em', color: DARK }}>
              Opportunités d'<span style={{ color: GREEN }}>investissement</span>
            </h2>
          </div>
          <Link to={ROUTES.OPPORTUNITES}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 22px', borderRadius: 100, textDecoration: 'none', border: `1px solid ${GREEN_DIM}`, background: GREEN_SOFT, fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: GREEN, transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(0,98,51,0.4)'; e.currentTarget.style.background = GREEN_MED; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = GREEN_DIM; e.currentTarget.style.background = GREEN_SOFT; }}>
            Voir tout <ArrowUpRight size={13} />
          </Link>
        </div>

        {regionId ? (
          <FilteredProjectsSection fixedRegionId={regionId} mode="region" />
        ) : (
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, color: DARK, lineHeight: 1.6, textAlign: 'center', margin: 0 }}>
            Aucune opportunité pour le moment.
          </p>
        )}
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   5. EcosystemSection
══════════════════════════════════════════════════════════════════ */
function EcosystemSection({ region }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const eco = region.ecosystem || {};
  const groups = [
    { title: 'CRI & Accompagnement', items: eco.cri ? [eco.cri] : [`CRI ${region.name.split('-')[0].trim()}`], Icon: Building2 },
    { title: 'Zones & Pôles', items: eco.zones?.length ? eco.zones : [`Zone industrielle de ${region.name.split('-')[0].trim()}`, "Parc d'activités économiques"], Icon: MapPin },
    { title: 'Avantages & Incitations', items: eco.advantages?.length ? eco.advantages : ['Exonération IS 5 ans', 'Foncier industriel aménagé', 'Appui AMDIE'], Icon: TrendingUp },
  ];

  return (
    <section ref={ref} className="rd-section" style={{ background: WHITE, position: 'relative', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
      <div className="rd-noise" />
      <div className="rd-inner">
        <Kicker animate={inView}>Écosystème & Dispositifs</Kicker>
        <motion.h2
          initial={{ opacity: 0, y: 22 }} animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.08 }}
          style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,3vw,2.7rem)', fontWeight: 700, lineHeight: 1.08, letterSpacing: '-0.025em', color: DARK, marginBottom: 40 }}>
          Un environnement{' '}<span style={{ color: GREEN }}>favorable à l'investissement</span>
        </motion.h2>
        <div className="rd-eco-grid">
          {groups.map((group, gi) => (
            <motion.div key={group.title}
              initial={{ opacity: 0, y: 20 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: gi * 0.12, duration: 0.6 }}
              className="rd-eco-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, marginBottom: 18 }}>
                <span style={{ width: 36, height: 36, borderRadius: 10, background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <group.Icon size={15} style={{ color: GREEN }} />
                </span>
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11.5, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: DARK }}>{group.title}</span>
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

/* ══════════════════════════════════════════════════════════════════
   Explorer d'autres régions — map section
══════════════════════════════════════════════════════════════════ */
function ExplorerRegionsMapSection({ region }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  const navigate = useNavigate();

  return (
    <section ref={ref} className="rd-section" style={{ background: '#f8faf9', position: 'relative', borderTop: '1px solid rgba(0,0,0,0.06)' }}>
      <div className="rd-noise" />
      <div className="rd-inner">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
          <div>
            <Kicker animate={inView}>Explorer d'autres régions</Kicker>
            <motion.h2
              initial={{ opacity: 0, y: 18 }} animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.05 }}
              style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,3vw,2.5rem)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.02em', color: DARK, borderBottom: `3px solid ${GREEN}`, paddingBottom: 10, display: 'inline-block' }}>
              Régions <span style={{ color: GREEN }}>du Maroc</span>
            </motion.h2>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.15 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(1rem,3vw,1.5rem)', marginTop: 20 }}>

          {/* Map — constrained via CSS class for responsive sizing */}
          <div className="rd-map-wrap">
            <MoroccoMapReal
              selectedSlug={region?.slug}
              onRegionClick={(slug) => {
                if (!slug) return;
                navigate(ROUTES.REGION(slug));
                window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
              }}
              className="rd-explorer-map"
            />
          </div>

          <p style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: DARK,
            textAlign: 'center', maxWidth: 340,
          }}>
            <Info size={16} style={{ color: GREEN, flexShrink: 0 }} />
            <span>Cliquez sur une région pour explorer </span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   MAIN EXPORT — no CTABanner, no FooterSection
══════════════════════════════════════════════════════════════════ */
export default function RegionDetailLayout({ region, otherRegions }) {
  if (!region) return null;
  return (
    <>
      <style>{CSS}</style>
      <div style={{ background: WHITE, minHeight: '100vh', color: DARK }}>
        <RegionHero               region={region} />
        <OverviewSection          region={region} />
        <RegionEnChiffresSection  region={region} />
        <AtoutsSection            region={region} />
        <OpportunitiesSection     region={region} />
        <ExplorerRegionsMapSection region={region} />
      </div>
    </>
  );
}