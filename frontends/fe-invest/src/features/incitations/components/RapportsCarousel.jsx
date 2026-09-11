import { useRef, useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Download } from 'lucide-react';
import { get } from '../../../api/client';
import { resolveFileUrl } from '../../../api/contentApi';
import { API_RAPPORTS_INCITATION } from '../../../api/endpoints';
import { usePortailRefresh } from '../../../hooks/usePortailRefresh';
import { ROUTES } from '../../../config/paths';
import { DARK } from './IncitationsStyles';

const W = 260;
const GAP = 16;

const styles = `
  .rp-track {
    display: flex;
    gap: ${GAP}px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding-bottom: 4px;
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .rp-track::-webkit-scrollbar { display: none; }

  /* Wrapped, centered cards (e.g. secteur detail) */
  .rp-track-centered {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: ${GAP}px;
    padding-bottom: 4px;
  }

  .rp-card {
    position: relative;
    width: ${W}px;
    min-width: ${W}px;
    height: 360px;
    border-radius: 16px;
    overflow: hidden;
    scroll-snap-align: start;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    cursor: default;
    border: 1px solid rgba(0,0,0,0.08);
  }

  .rp-card-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    display: block;
    transition: transform 0.5s cubic-bezier(0.16,1,0.3,1);
  }

  .rp-card:hover .rp-card-img {
    transform: scale(1.03);
  }

  /* Dark scrim only at bottom — title stays readable, image stays visible */
  .rp-card-scrim {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(
      to bottom,
      rgba(0,0,0,0)    0%,
      rgba(0,0,0,0)    40%,
      rgba(0,0,0,0.55) 72%,
      rgba(0,0,0,0.82) 100%
    );
    pointer-events: none;
  }

  .rp-card-body {
    position: relative;
    z-index: 2;
    padding: 0 16px 18px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .rp-card-title {
    font-family: 'DM Sans', sans-serif;
    font-size: 13.5px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.45;
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-shadow: 0 1px 4px rgba(0,0,0,0.3);
  }

  .rp-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    width: 100%;
    padding: 10px 0;
    border-radius: 10px;
    border: 1.5px solid rgba(255,255,255,0.55);
    background: rgba(255,255,255,0.12);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    font-family: 'DM Sans', sans-serif;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #ffffff;
    text-decoration: none;
    cursor: pointer;
    transition: background 0.2s, border-color 0.2s, transform 0.15s;
    box-sizing: border-box;
  }

  .rp-btn:hover {
    background: rgba(255,255,255,0.22);
    border-color: rgba(255,255,255,0.85);
    transform: translateY(-1px);
  }

  .rp-btn:active {
    transform: translateY(0);
  }

  .rp-btn-disabled {
    opacity: 0.45;
    pointer-events: none;
  }

  /* No-image fallback card */
  .rp-card-fallback {
    position: absolute;
    inset: 0;
    background: linear-gradient(145deg, #1a2535 0%, #263347 100%);
  }

  /* Nav arrows */
  .rp-arr {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid rgba(0,0,0,0.12);
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.15s, transform 0.15s;
    color: ${DARK};
    padding: 0;
  }

  .rp-arr:hover {
    background: #f4f4f4;
    transform: scale(1.06);
  }

  .rp-arr:active { transform: scale(0.97); }
`;

/**
 * @param {{ ctaMode?: 'download' | 'discover', discoverTo?: string, centerTrack?: boolean }} [props]
 */
export default function RapportsCarousel({
  ctaMode = 'download',
  discoverTo = ROUTES.INCITATIONS,
  centerTrack = false,
} = {}) {
  const trackRef = useRef(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRapports = useCallback(() => {
    setLoading(true);
    setError(null);
    get(API_RAPPORTS_INCITATION)
      .then((data) => {
        if (data && Array.isArray(data.items)) setItems(data.items);
      })
      .catch((e) => setError(e?.message || 'Chargement impossible'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    get(API_RAPPORTS_INCITATION)
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.items)) setItems(data.items);
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || 'Chargement impossible');
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  usePortailRefresh(fetchRapports);

  const slide = (d) => {
    if (centerTrack) return;
    trackRef.current?.scrollBy({ left: d * (W + GAP), behavior: 'smooth' });
  };

  if (error) {
    return (
      <div style={{ fontFamily: "'DM Sans',sans-serif", color: DARK, padding: '1rem 0' }}>
        <style>{styles}</style>
        <p style={{ margin: 0, fontSize: 14 }}>{error}</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ fontFamily: "'DM Sans',sans-serif", color: DARK, padding: '1rem 0' }}>
        <style>{styles}</style>
        <p style={{ margin: 0, fontSize: 14 }}>Chargement des rapports…</p>
      </div>
    );
  }

  return (
    <div>
      <style>{styles}</style>

      {/* Header row */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: centerTrack ? 'center' : 'space-between',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 20,
      }}>
        <span style={{
          fontFamily: "'DM Sans',sans-serif",
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: '.28em',
          textTransform: 'uppercase',
          color: DARK,
          opacity: 0.6,
          textAlign: centerTrack ? 'center' : 'left',
        }}>
        </span>
        {!centerTrack && (
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="rp-arr" onClick={() => slide(-1)} aria-label="Précédent">
              <ArrowLeft size={14} strokeWidth={2.5} />
            </button>
            <button type="button" className="rp-arr" onClick={() => slide(1)} aria-label="Suivant">
              <ArrowRight size={14} strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>

      {/* Track */}
      <div ref={centerTrack ? undefined : trackRef} className={centerTrack ? 'rp-track-centered' : 'rp-track'}>
        {items.map((r, i) => (
          <motion.div
            key={r.id}
            className="rp-card"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Background: image or fallback */}
            {r.backgroundUrl ? (
              <img
                className="rp-card-img"
                src={resolveFileUrl(r.backgroundUrl)}
                alt=""
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="rp-card-fallback" />
            )}

            {/* Bottom scrim for legibility */}
            <div className="rp-card-scrim" />

            {/* Content anchored to bottom */}
            <div className="rp-card-body">
              <p className="rp-card-title">{r.title}</p>

              {ctaMode === 'discover' ? (
                <Link to={discoverTo} className="rp-btn">
                  <span>Découvrez</span>
                  <ArrowRight size={12} strokeWidth={2.5} aria-hidden />
                </Link>
              ) : r.fileUrl ? (
                <a
                  href={resolveFileUrl(r.fileUrl)}
                  download
                  className="rp-btn"
                >
                  <Download size={12} strokeWidth={2.5} />
                  Télécharger PDF
                </a>
              ) : (
                <span className="rp-btn rp-btn-disabled">
                  <Download size={12} strokeWidth={2.5} />
                  PDF non disponible
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}