import { useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, ArrowLeft, ArrowRight, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { ROUTES } from '../../../config/paths';
import { useRegionsSection } from '../../../api/hooks/useRegionsSection';
import { useApiSectorsRegions } from '../../../context/ApiSectorsRegionsContext';
import { fetchAllSecteursUnifiesByRegion, toUuid } from '../../../api/contentApi';
import MoroccoMapReal from '../../../components/common/MoroccoMapReal';
import { getAtoutsFallbackSectors, slugifySecteurLabel } from '../../../utils/regionAtoutsFallbackSectors';

function slugifyTitle(t) {
  if (!t || typeof t !== 'string') return '';
  return t.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

const GREEN      = '#006233';
const GREEN_DIM  = 'rgba(0,98,51,0.18)';
const GREEN_SOFT = 'rgba(0,98,51,0.08)';
const DARK       = '#0f172a';

const CARD_W   = 200;
const CARD_H   = 134;
const CARD_GAP = 12;

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

@keyframes rgn-shimmer {
  from { background-position: 0% center; }
  to   { background-position: 300% center; }
}
.rgn-gold {
  background: linear-gradient(110deg,#004d20 0%,#006233 20%,#00a050 38%,#008844 52%,#006233 70%,#00b859 84%,#004d20 100%);
  background-size: 300% auto;
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: rgn-shimmer 9s linear infinite;
}

@keyframes rgn-scan {
  from { top: -2px; } to { top: calc(100% + 2px); }
}
.rgn-scan { animation: rgn-scan 3.2s ease-in-out infinite; }

@keyframes rgn-skel-shine {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}

.rgn-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: .025;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

.rgn-arrow-btn {
  width: clamp(28px, 6vw, 40px); 
  height: clamp(28px, 6vw, 40px); 
  border-radius: 50%;
  border: 1px solid rgba(0,0,0,0.1);
  background: #ffffff;
  display: flex; align-items: center; justify-content: center;
  color: #0f172a; cursor: pointer;
  transition: background .2s, border-color .2s, transform .15s;
  flex-shrink: 0;
}
.rgn-arrow-btn:hover { background: rgba(0,0,0,.06); border-color: rgba(0,0,0,.2); transform: scale(1.08); }
.rgn-arrow-btn:active { transform: scale(0.96); }

.rgn-card {
  flex: 0 0 clamp(150px, 22vw, 200px);
  flex-shrink: 0;
  width: clamp(150px, 22vw, 200px);
  height: auto;
  aspect-ratio: 200/134;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(0,0,0,0.07);
  background: #ffffff;
  box-shadow: none;
  transition: border-color .25s;
  cursor: pointer;
  scroll-snap-align: start;
}
.rgn-card:hover {
  border-color: rgba(0,98,51,0.35);
  box-shadow: none;
}

.rgn-sector-track {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: clamp(8px, 1.5vw, 12px);
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  padding-bottom: 4px;
}
.rgn-sector-track::-webkit-scrollbar { display: none; }

.rgn-pill {
  display: flex; align-items: center; gap: 10px;
  padding: clamp(7px, 1.2vw, 9px) clamp(10px, 1.8vw, 14px); 
  border-radius: 10px;
  cursor: pointer; text-align: left; width: 100%;
  border: 1px solid rgba(0,0,0,0.07);
  background: transparent;
  transition: background .2s, border-color .2s, transform .18s;
  font-family: "'DM Sans',sans-serif";
}
.rgn-pill:hover {
  background: rgba(0,98,51,0.05);
  border-color: rgba(0,98,51,0.2);
  transform: translateX(3px);
}
.rgn-pill.active {
  background: rgba(0,98,51,0.07);
  border-color: rgba(0,98,51,0.3);
  transform: translateX(0);
}

.rgn-detail-card {
  background: #ffffff;
  border: 1px solid rgba(0,0,0,0.07);
  border-radius: 20px;
  box-shadow: none;
  position: relative; overflow: hidden;
}

.rgn-stat {
  display: flex; flex-direction: column; gap: 4px;
  padding: clamp(10px, 1.5vw, 12px) clamp(12px, 1.8vw, 14px); 
  border-radius: 10px;
  border: 1px solid rgba(0,98,51,0.12);
  background: rgba(0,98,51,0.03);
  flex: 1; min-width: 0;
}

.rgn-map-col {
  flex: 0 0 clamp(180px, 24%, 300px);
  display: flex; align-items: center; justify-content: center;
}

@keyframes rgn-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(0,98,51,0.4); }
  70%  { box-shadow: 0 0 0 8px rgba(0,98,51,0); }
  100% { box-shadow: 0 0 0 0 rgba(0,98,51,0); }
}
.rgn-pulse { animation: rgn-pulse 2.4s ease-out infinite; }

/* Responsive layout */
@media (max-width: 1024px) {
  .rgn-layout { flex-direction: column !important; }
  .rgn-sidebar { width: 100% !important; flex-direction: row !important; flex-wrap: wrap; gap: 8px !important; }
  .rgn-sidebar .rgn-sidebar-label { display: none !important; }
}

@media (max-width: 768px) {
  .rgn-layout { 
    flex-direction: column !important; 
  }
  
  .rgn-sidebar {
    width: 100% !important;
    flex-direction: row !important;
    flex-wrap: wrap;
    gap: 8px !important;
    order: 1;
    margin-bottom: clamp(20px, 3vw, 24px);
  }
  .rgn-sidebar .rgn-sidebar-label { display: none !important; }
  
  .rgn-map-col { 
    flex: 1 !important;
    width: 100% !important;
    order: 2;
    margin-left: 0 !important;
    margin-right: 0 !important;
    margin-bottom: clamp(20px, 3vw, 24px);
  }
  
  .rgn-detail-card {
    order: 3;
    flex: 1 !important;
    width: 100% !important;
  }
  
  .rgn-card {
    flex: 0 0 clamp(120px, 28vw, 160px);
    width: clamp(120px, 28vw, 160px);
  }
}

@media (max-width: 480px) {
  .rgn-card {
    flex: 0 0 clamp(100px, 30vw, 140px);
    width: clamp(100px, 30vw, 140px);
  }
}
`;

function SectorCard({ name, img, sectorSlug, onNavigate }) {
  const [hov, setHov] = useState(false);
  const hasImage = img && img.trim() !== '';
  return (
    <div
      onClick={onNavigate}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ width: '100%', height: '100%', position: 'relative', cursor: 'pointer' }}
    >
      {hasImage ? (
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: img ? `url("${img}")` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transform: hov ? 'scale(1.07)' : 'scale(1)',
          transition: 'transform 0.55s cubic-bezier(0.16,1,0.3,1)',
          borderRadius: 13,
        }} />
      ) : (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(0,0,0,0.06)',
          borderRadius: 13,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          <span style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 'clamp(8px, 1.5vw, 10px)', 
            fontWeight: 600,
            color: DARK,
            letterSpacing: '0.06em',
          }}>
            Sans image
          </span>
        </div>
      )}

      <div style={{
        position: 'absolute', inset: 0, borderRadius: 13,
        background: hov
          ? 'linear-gradient(to top, rgba(5,12,22,0.97) 0%, rgba(5,12,22,0.5) 44%, rgba(5,12,22,0.06) 72%, transparent 100%)'
          : 'linear-gradient(to top, rgba(5,12,22,0.90) 0%, rgba(5,12,22,0.44) 48%, rgba(5,12,22,0.04) 72%, transparent 100%)',
        transition: 'background 0.28s',
      }} />

      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: 'clamp(6px, 1.2vw, 10px) clamp(8px, 1.5vw, 10px)', zIndex: 2,
      }}>
        <h4 style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 'clamp(9px, 1.2vw, 11px)', 
          fontWeight: 600, fontStyle: 'normal',
          lineHeight: 1.2,
          color: '#ffffff',
          marginBottom: hov ? 5 : 0,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          transition: 'margin 0.2s',
          margin: 0,
        }}>
          {name}
        </h4>

        <div style={{
          display: 'flex', alignItems: 'center', gap: 'clamp(3px, 0.6vw, 5px)',
          opacity: hov ? 1 : 0,
          transform: hov ? 'translateY(0)' : 'translateY(4px)',
          transition: 'opacity 0.22s, transform 0.22s',
        }}>
          <span style={{ width: 8, height: 0.5, background: `linear-gradient(to right, ${GREEN}, transparent)`, flexShrink: 0 }} />
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(6px, 0.8vw, 7.5px)', fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)' }}>
            Explorer
          </span>
          <ArrowUpRight size={8} style={{ color: GREEN, flexShrink: 0 }} />
        </div>
      </div>
    </div>
  );
}

function SectorGrid({ sectors }) {
  const navigate = useNavigate();
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
      gap: 'clamp(8px, 1.5vw, 12px)',
    }}>
      {sectors.map((item, i) => (
        <div
          key={`${item.slug}-${i}`}
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '200/134',
            borderRadius: 14,
            overflow: 'hidden',
          }}
        >
          <SectorCard
            name={item.name}
            img={item.img}
            sectorSlug={item.slug}
            onNavigate={() => navigate(`/secteurs/${item.slug}`)}
          />
        </div>
      ))}
    </div>
  );
}

function SectorCarousel({ sectors }) {
  const navigate = useNavigate();
  const trackRef = useRef(null);
  const hasDragged = useRef(false);
  const dragStartX = useRef(0);
  const dragStartScroll = useRef(0);
  const isDragging = useRef(false);

  const scrollBy = (delta) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const onArrow = (dir) => {
    scrollBy(dir * (CARD_W + CARD_GAP));
  };

  const getX = (e) => (e.touches ? e.touches[0].clientX : e.clientX);

  const onPointerDown = (e) => {
    if (e.target.closest('a')) return;
    hasDragged.current = false;
    isDragging.current = true;
    dragStartX.current = getX(e);
    dragStartScroll.current = trackRef.current?.scrollLeft ?? 0;
  };

  const onPointerMove = (e) => {
    const el = trackRef.current;
    if (!el || !isDragging.current) return;
    if (e.cancelable && e.touches) e.preventDefault();
    const x = getX(e);
    if (Math.abs(x - dragStartX.current) > 5) hasDragged.current = true;
    el.scrollLeft = dragStartScroll.current + (dragStartX.current - x);
  };

  const onPointerUp = () => {
    isDragging.current = false;
    setTimeout(() => { hasDragged.current = false; }, 100);
  };

  useEffect(() => {
    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    return () => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
    };
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('touchmove', onPointerMove, { passive: false });
    el.addEventListener('touchend', onPointerUp);
    el.addEventListener('touchcancel', onPointerUp);
    return () => {
      el.removeEventListener('touchmove', onPointerMove);
      el.removeEventListener('touchend', onPointerUp);
      el.removeEventListener('touchcancel', onPointerUp);
    };
  }, []);

  const onCardClick = (item) => {
    if (!hasDragged.current) navigate(`/secteurs/${item.slug}`);
  };

  return (
    <div style={{ width: '100%', minWidth: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'clamp(10px, 1.5vw, 12px)' }}>
        <span style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 'clamp(8px, 0.9vw, 9px)', 
          fontWeight: 700,
          letterSpacing: '0.26em', 
          textTransform: 'uppercase',
          color: DARK,
        }}>
          Secteurs stratégiques clés
        </span>
        <div style={{ display: 'flex', gap: 'clamp(4px, 0.8vw, 6px)' }}>
          {[{ d: -1, Icon: ChevronLeft, label: 'Précédent' }, { d: 1, Icon: ChevronRight, label: 'Suivant' }].map(({ d, Icon, label }) => (
            <button key={label} type="button" aria-label={label} onClick={() => onArrow(d)} className="rgn-arrow-btn">
              <Icon size={14} strokeWidth={2.5} />
            </button>
          ))}
        </div>
      </div>

      <div
        ref={trackRef}
        className="rgn-sector-track"
        style={{
          cursor: 'grab',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
        onMouseDown={(e) => { e.currentTarget.style.cursor = 'grabbing'; onPointerDown(e); }}
        onMouseUp={(e) => { e.currentTarget.style.cursor = 'grab'; }}
        onMouseLeave={(e) => { e.currentTarget.style.cursor = 'grab'; }}
        onTouchStart={onPointerDown}
      >
        {sectors.map((item, i) => (
          <div key={`${item.slug}-${i}`} className="rgn-card">
            <SectorCard
              name={item.name}
              img={item.img}
              sectorSlug={item.slug}
              onNavigate={() => onCardClick(item)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function RegionPill({ region, isActive, onClick }) {
  return (
    <button
      type="button"
      onClick={() => onClick(region.slug)}
      aria-pressed={isActive}
      className={`rgn-pill${isActive ? ' active' : ''}`}
      style={{
        transform: isActive ? 'none' : undefined,
      }}
    >
      <span style={{
        width: 5, height: 5, borderRadius: '50%', flexShrink: 0,
        background: isActive ? GREEN : 'rgba(0,0,0,0.18)',
        boxShadow: isActive ? `0 0 5px rgba(0,98,51,0.45)` : 'none',
        transition: 'background 0.2s, box-shadow 0.2s',
      }} />
      <span style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 'clamp(9px, 1.2vw, 10px)', 
        fontWeight: 600,
        color: isActive ? GREEN : 'rgba(0,0,0,0.28)',
        letterSpacing: '0.08em', 
        flexShrink: 0,
        transition: 'color 0.2s',
      }}>
        {region.num}
      </span>
      <span style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 'clamp(10px, 1.4vw, 11.5px)', 
        fontWeight: isActive ? 600 : 400,
        color: isActive ? DARK : 'rgba(0,0,0,0.52)',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        flex: 1, transition: 'color 0.2s',
      }}>
        {region.short}
      </span>
      {isActive && (
        <ArrowUpRight size={12} style={{ color: GREEN, flexShrink: 0, opacity: 0.7 }} />
      )}
    </button>
  );
}

function StatCard({ stat, delay }) {
  return (
    <motion.div
      className="rgn-stat"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <span style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 'clamp(7.5px, 0.9vw, 8.5px)', 
        fontWeight: 700,
        letterSpacing: '0.2em', 
        textTransform: 'uppercase',
        color: DARK,
      }}>
        {stat.label}
      </span>
      <span style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 'clamp(0.95rem, 1.8vw, 1.35rem)',
        fontWeight: 600, fontStyle: 'normal', lineHeight: 1,
        background: `linear-gradient(135deg, #00a050 0%, ${GREEN} 50%, #008844 100%)`,
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
      }}>
        {stat.value}
      </span>
    </motion.div>
  );
}

function RegionDetailPanel({ region, loadingSectors = false, secteursContentRaw = [] }) {
  if (!region) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        height: 'clamp(240px, 50vw, 280px)', gap: 14,
      }}>
        <MapPin size={28} style={{ color: 'rgba(0,98,51,0.22)' }} />
        <p style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 'clamp(11px, 1.5vw, 12px)', 
          color: DARK,
          letterSpacing: '0.06em',
        }}>
          Sélectionnez une région à explorer
        </p>
      </div>
    );
  }

  const { name, description, stats = [], sectors = [] } = region;

  let sectorSource = [];
  if (!loadingSectors) {
    if (Array.isArray(sectors) && sectors.length > 0) {
      sectorSource = sectors;
    } else {
      const fb = getAtoutsFallbackSectors(region.slug);
      if (fb?.length) {
        sectorSource = fb;
      } else if (Array.isArray(secteursContentRaw) && secteursContentRaw.length > 0) {
        sectorSource = secteursContentRaw
          .map((c) => (c.title || '').trim())
          .filter(Boolean)
          .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' }));
      }
    }
  }

  const sectorItems = sectorSource.map((sectorName) => {
    const content = (secteursContentRaw || []).find(
      (c) => (c.title || '').trim().toLowerCase() === (sectorName || '').trim().toLowerCase()
    ) || (secteursContentRaw || []).find(
      (c) => slugifyTitle(c.title) === slugifyTitle(sectorName)
    );
    return {
      name: sectorName,
      img: content?.heroImage ? String(content.heroImage).trim() : '',
      slug: content?.slug || slugifySecteurLabel(sectorName) || slugifyTitle(sectorName),
    };
  });

  return (
    <div>
      <div style={{ marginBottom: 'clamp(12px, 2vw, 16px)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 1.2vw, 10px)', marginBottom: 'clamp(8px, 1.2vw, 10px)' }}>
          <div style={{ position: 'relative', width: 'clamp(24px, 3vw, 36px)', height: 1, overflow: 'hidden', flexShrink: 0 }}>
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to right, transparent, rgba(0,98,51,0.32))` }} />
            <div className="rgn-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: `linear-gradient(to right, transparent, ${GREEN}, transparent)` }} />
          </div>
          <span style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 'clamp(8px, 0.9vw, 9px)', 
            fontWeight: 700,
            letterSpacing: '0.28em', 
            textTransform: 'uppercase',
            color: 'rgba(0,98,51,0.55)',
          }}>
            Maroc · Région
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
          <h3 style={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 'clamp(1.35rem, 2.5vw, 2rem)',
            fontWeight: 600, fontStyle: 'normal',
            lineHeight: 1.1,
            letterSpacing: '-0.01em',
            color: DARK,
            margin: 0,
          }}>
            {name}
          </h3>
          <span className="rgn-pulse" style={{
            width: 8, height: 8, borderRadius: '50%',
            background: GREEN, flexShrink: 0, marginTop: 8,
            display: 'block',
          }} />
        </div>

        <div style={{
          height: 1, width: 'clamp(36px, 4vw, 48px)', marginTop: 'clamp(10px, 1.5vw, 14px)',
          background: `linear-gradient(to right, ${GREEN}, transparent)`,
        }} />
      </div>

      {description && (
        <p style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 'clamp(12px, 1.6vw, 13px)',
          fontWeight: 400,
          lineHeight: 1.75,
          color: DARK,
          marginBottom: 'clamp(16px, 2.5vw, 20px)',
          maxWidth: 560,
          textAlign: 'justify',
          textWrap: 'pretty',
          overflowWrap: 'anywhere',
          hyphens: 'auto',
        }}>
          {description}
        </p>
      )}

      {stats.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'clamp(6px, 1vw, 8px)', marginBottom: 'clamp(16px, 2.5vw, 22px)' }}>
          {stats.slice(0, 4).map((stat, i) => (
            <StatCard key={`${stat.label}-${stat.value}-${i}`} stat={stat} delay={i * 0.05} />
          ))}
        </div>
      )}

      <div style={{
        height: 1,
        background: 'linear-gradient(to right, transparent, rgba(0,98,51,0.15), transparent)',
        margin: '0 0 clamp(14px, 2vw, 20px)',
      }} />

      {loadingSectors ? (
        <div style={{ marginBottom: 'clamp(14px, 2vw, 20px)' }}>
          <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(8px, 0.9vw, 9px)', fontWeight: 700, letterSpacing: '0.26em', textTransform: 'uppercase', color: DARK, marginBottom: 'clamp(10px, 1.5vw, 12px)' }}>Secteurs stratégiques clés</div>
          <div style={{ display: 'flex', gap: 'clamp(6px, 1vw, 8px)', flexWrap: 'wrap' }}>
            {[...Array(3)].map((_, i) => (
              <div key={i} style={{ width: 'clamp(100px, 20vw, 140px)', height: 'clamp(60px, 15vw, 80px)', borderRadius: 14, background: 'linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.03) 100%)', animation: 'rgn-skel-shine 1.5s ease-in-out infinite', animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
        </div>
      ) : sectorItems.length > 0 ? (
        <SectorCarousel sectors={sectorItems} />
      ) : (
        <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(11px, 1.4vw, 12px)', color: DARK, marginBottom: 'clamp(14px, 2vw, 20px)' }}>
          Aucun secteur unifié pour les projets de cette région.
        </p>
      )}

      <div style={{
        height: 1,
        background: 'linear-gradient(to right, transparent, rgba(0,98,51,0.15), transparent)',
        margin: 'clamp(14px, 2vw, 20px) 0',
      }} />

      <Link
        to={ROUTES?.REGIONS ? `${ROUTES.REGIONS}/${region.slug}` : '#'}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 'clamp(6px, 1vw, 8px)',
          padding: 'clamp(7px, 1vw, 9px) clamp(14px, 2vw, 20px)', 
          borderRadius: 8,
          border: '1px solid rgba(0,98,51,0.28)',
          background: 'rgba(0,98,51,0.05)',
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 'clamp(9px, 1.1vw, 10.5px)', 
          fontWeight: 700,
          letterSpacing: '0.16em', 
          textTransform: 'uppercase',
          color: GREEN, textDecoration: 'none',
          transition: 'background 0.2s, border-color 0.2s, transform 0.15s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background  = 'rgba(0,98,51,0.10)';
          e.currentTarget.style.borderColor = 'rgba(0,98,51,0.5)';
          e.currentTarget.style.transform   = 'translateY(-1px)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background  = 'rgba(0,98,51,0.05)';
          e.currentTarget.style.borderColor = 'rgba(0,98,51,0.28)';
          e.currentTarget.style.transform   = 'translateY(0)';
        }}
      >
        <MapPin size={12} />
        Explorer la région
        <ArrowUpRight size={13} style={{ marginLeft: 2 }} />
      </Link>
    </div>
  );
}

export default function MoroccoRegionsSection() {
  const sectionRef = useRef(null);
  const headerRef  = useRef(null);
  const { regions, getRegionBySlug, loading, error } = useRegionsSection();
  const { secteursContentRaw = [] } = useApiSectorsRegions();
  const [selectedSlug, setSelectedSlug] = useState(null);
  const [regionSectors, setRegionSectors] = useState([]);
  const [loadingSectors, setLoadingSectors] = useState(false);
  const region = selectedSlug ? getRegionBySlug(selectedSlug) : null;
  const inView = useInView(sectionRef, { once: true, margin: '-80px' });
  const hdrIn  = useInView(headerRef,  { once: true, margin: '-60px' });

  useEffect(() => {
    if (regions.length > 0 && selectedSlug === null) {
      setSelectedSlug(regions[0].slug);
    }
  }, [regions, selectedSlug]);

  const sectorsCacheRef = useRef(new Map());
  const SECTORS_CACHE_TTL_MS = 5 * 60 * 1000;

  useEffect(() => {
    if (!region?.regionId) {
      setRegionSectors([]);
      return;
    }
    const tid = region.regionId;
    const cached = sectorsCacheRef.current.get(tid);
    if (cached && Date.now() - cached.ts < SECTORS_CACHE_TTL_MS) {
      setRegionSectors(cached.sectors);
      setLoadingSectors(false);
      return;
    }
    let cancelled = false;
    setLoadingSectors(true);
    const uuid = toUuid(tid);
    fetchAllSecteursUnifiesByRegion(uuid)
      .then((names) => {
        if (cancelled) return;
        sectorsCacheRef.current.set(tid, { sectors: names, ts: Date.now() });
        setRegionSectors(names);
      })
      .catch(() => { if (!cancelled) setRegionSectors([]); })
      .finally(() => { if (!cancelled) setLoadingSectors(false); });
    return () => { cancelled = true; };
  }, [region?.regionId]);

  return (
    <>
      <style>{CSS}</style>

      <section
        ref={sectionRef}
        id="regions"
        style={{
          background: '#ffffff',
          position: 'relative',
          overflow: 'hidden',
          padding: 'clamp(3.5rem, 6vw, 6rem) 0 clamp(1.5rem, 3vw, 3rem)',
        }}
      >
        <div className="rgn-noise" />

        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1rem, 4vw, 3.5rem)' }}>

          <div
            ref={headerRef}
            style={{
              marginBottom: 'clamp(1.5rem, 3vw, 2.5rem)',
              display: 'flex', alignItems: 'flex-start',
              justifyContent: 'space-between',
              flexWrap: 'wrap', gap: 'clamp(1rem, 2vw, 2rem)',
            }}
          >
            <div style={{ flex: 1, minWidth: 'min(100%, 250px)' }}>
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={hdrIn ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 1.5vw, 13px)', marginBottom: 'clamp(10px, 1.5vw, 14px)' }}
              >
                <div style={{ position: 'relative', width: 'clamp(30px, 4vw, 46px)', height: 1, overflow: 'hidden', flexShrink: 0 }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, transparent, rgba(0,98,51,0.32))' }} />
                  <div className="rgn-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: `linear-gradient(to right, transparent, ${GREEN}, transparent)` }} />
                </div>
                <span style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 'clamp(8px, 0.9vw, 10px)',
                  fontWeight: 600, 
                  letterSpacing: '0.28em', 
                  textTransform: 'uppercase',
                  color: DARK,
                  whiteSpace: 'nowrap',
                }}>
                  Zones d'investissement stratégiques
                </span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 22 }}
                animate={hdrIn ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.78, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 'clamp(1.3rem, 2.8vw, 2.2rem)',
                  fontWeight: 600, fontStyle: 'normal',
                  lineHeight: 1.2, 
                  letterSpacing: '-0.01em',
                  color: DARK, 
                  margin: 0,
                }}
              >
                Découvrez le potentiel des{' '}
                <span style={{ color: GREEN, fontWeight: 600 }}>Régions du Maroc</span>
              </motion.h2>

              <motion.div
                initial={{ scaleX: 0 }}
                animate={hdrIn ? { scaleX: 1 } : {}}
                transition={{ duration: 0.55, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  height: 1, 
                  width: 'clamp(40px, 5vw, 52px)', 
                  marginTop: 'clamp(12px, 2vw, 18px)',
                  background: `linear-gradient(to right, ${GREEN}, transparent)`,
                  transformOrigin: 'left',
                }}
              />
              {error && (
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(10px, 1.2vw, 11px)', color: '#94a3b8', marginTop: 'clamp(6px, 0.8vw, 8px)', margin: 0 }}>
                  Les données ne sont pas disponibles pour le moment.
                </p>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={hdrIn ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.3 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 'clamp(6px, 1vw, 8px)',
                padding: 'clamp(7px, 1vw, 8px) clamp(12px, 1.8vw, 16px)', 
                borderRadius: 8,
                border: `1px solid ${GREEN_DIM}`,
                background: GREEN_SOFT,
                flexShrink: 0,
              }}
            >
              <MapPin size={12} style={{ color: GREEN, flexShrink: 0 }} />
              <span style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 'clamp(10px, 1.2vw, 11px)', 
                fontWeight: 600,
                color: 'rgba(0,98,51,0.8)', 
                letterSpacing: '0.08em',
                whiteSpace: 'nowrap',
              }}>
                {region ? `Région ${regions.find((r) => r.slug === selectedSlug)?.num ?? '—'}` : `${regions.length} région${regions.length !== 1 ? 's' : ''}`}
              </span>
            </motion.div>
          </div>

          <motion.div
            className="rgn-layout"
            initial={{ opacity: 0, y: 36 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            style={{ display: 'flex', gap: 'clamp(12px, 2vw, 28px)', alignItems: 'stretch' }}
          >

            <div
              className="rgn-sidebar"
              style={{
                width: 'clamp(120px, 18%, 180px)',
                flexShrink: 0,
                display: 'flex', flexDirection: 'column', gap: 'clamp(2px, 0.5vw, 3px)',
              }}
            >
              <p
                className="rgn-sidebar-label"
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 'clamp(8px, 0.9vw, 9px)', 
                  fontWeight: 700,
                  letterSpacing: '0.26em', 
                  textTransform: 'uppercase',
                  color: DARK,
                  marginBottom: 'clamp(8px, 1.2vw, 10px)', 
                  paddingLeft: 4,
                  margin: 0,
                }}
              >
                Régions
              </p>
              {loading ? (
                [...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      height: 'clamp(30px, 5vw, 36px)',
                      borderRadius: 10,
                      background: 'linear-gradient(90deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.03) 100%)',
                      animation: 'rgn-skel-shine 1.5s ease-in-out infinite',
                      animationDelay: `${i * 0.08}s`,
                    }}
                  />
                ))
              ) : (
                regions.map(r => (
                  <RegionPill
                    key={r.slug}
                    region={r}
                    isActive={selectedSlug === r.slug}
                    onClick={setSelectedSlug}
                  />
                ))
              )}
            </div>

            <div
              className="rgn-map-col"
              style={{
                marginLeft: 'clamp(12px, 1.8vw, 24px)',
                marginRight: 'clamp(12px, 1.8vw, 24px)',
              }}
            >
              <div style={{ 
                position: 'relative', 
                width: '100%',
                maxWidth: 'clamp(150px, 70vw, 320px)',
                margin: '0 auto',
              }}>
                <MoroccoMapReal
                  selectedSlug={selectedSlug}
                  onRegionClick={setSelectedSlug}
                />
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'clamp(4px, 0.8vw, 6px)',
                  marginTop: 'clamp(10px, 1.5vw, 12px)', 
                  paddingTop: 'clamp(10px, 1.5vw, 12px)',
                  borderTop: '1px solid rgba(0,0,0,0.07)',
                }}>
                  <span style={{ width: 4, height: 4, borderRadius: '50%', background: GREEN, boxShadow: `0 0 5px rgba(0,98,51,0.5)` }} />
                  <span style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 'clamp(7px, 0.8vw, 8px)', 
                    fontWeight: 600,
                    letterSpacing: '0.18em', 
                    textTransform: 'uppercase',
                    color: DARK,
                  }}>
                    Interactif
                  </span>
                </div>
              </div>
            </div>

            <div
              className="rgn-detail-card"
              style={{
                flex: 1, minWidth: 0,
                padding: 'clamp(14px, 2vw, 24px)',
              }}
            >
              <div style={{
                position: 'absolute', top: -30, right: -30,
                width: 180, height: 180, borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(0,98,51,0.04) 0%, transparent 70%)',
                pointerEvents: 'none',
              }} />

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedSlug || 'empty'}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  style={{ position: 'relative', zIndex: 1 }}
                >
                  <RegionDetailPanel region={region ? { ...region, sectors: regionSectors } : null} loadingSectors={loadingSectors} secteursContentRaw={secteursContentRaw} />
                </motion.div>
              </AnimatePresence>
            </div>

          </motion.div>
        </div>
      </section>
    </>
  );
}