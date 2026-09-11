import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight, MapPin, TrendingUp, Clock, Banknote } from 'lucide-react';
import { GREEN, DARK } from '../constants';
import { OrgBadge, StatusBadge } from './Primitives';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

/* Metrics container responsif */
.project-metrics {
  position: relative;
  display: flex;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

/* Metric item */
.metric-item {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}

.metric-divider {
  position: absolute;
  top: 12px;
  bottom: 12px;
  right: 0;
  width: 1px;
  background: rgba(0, 0, 0, 0.12);
  z-index: 1;
}

/* Mobile: Stack metrics vertically */
@media (max-width: 480px) {
  .project-metrics {
    flex-direction: column;
  }

  .metric-item {
    padding: 10px 12px;
  }

  .metric-divider {
    display: none;
  }

  .metric-item:not(:last-child)::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 12px;
    right: 12px;
    height: 1px;
    background: rgba(0, 0, 0, 0.08);
  }
}

/* Tablet: 2 metrics per row on smaller tablets */
@media (max-width: 640px) {
  .project-card-container {
    padding: clamp(16px, 2vw, 22px) !important;
    gap: 12px !important;
  }

  .project-metrics {
    flex-wrap: wrap;
  }

  .metric-item {
    flex: 1 1 calc(50% - 6px);
    padding: 10px 12px;
    border: 1px solid rgba(0, 0, 0, 0.06);
    border-radius: 8px;
    background: rgba(0, 98, 51, 0.02);
  }

  .metric-divider {
    display: none;
  }
}

/* Mobile title size */
@media (max-width: 480px) {
  .project-title {
    font-size: clamp(0.85rem, 2.5vw, 0.95rem) !important;
    min-height: 2.4em !important;
  }

  .project-description {
    font-size: clamp(11px, 2vw, 12.5px) !important;
    min-height: 2.3rem !important;
  }
}

/* CTA button responsive */
@media (max-width: 640px) {
  .project-cta {
    font-size: clamp(10px, 1.5vw, 11px) !important;
    padding: 10px 16px !important;
    gap: 6px !important;
  }

  .project-cta svg {
    width: 12px !important;
    height: 12px !important;
  }
}

/* Carte : évite le débordement dans les grilles CSS */
.project-card-root {
  min-width: 0;
  width: 100%;
}

/* Pas de translation au tap (tactile) — évite cartes « collées » en hover fantôme */
@media (hover: none), (pointer: coarse) {
  .project-card-surface {
    transform: none !important;
  }
}

/* Lieu : 2 lignes max sur mobile très étroit */
@media (max-width: 480px) {
  .project-location-text {
    white-space: normal !important;
    display: -webkit-box !important;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

/* Métriques : minimum de taille lisible sur cartes étroites */
@media (max-width: 1024px) {
  .metric-item .metric-value {
    font-size: clamp(0.62rem, 2.6vw, 0.78rem) !important;
  }
}
`;

function Metric({ icon: Icon, label, value, accent }) {
  return (
    <div className="metric-item">
      {/* Label + icon */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
        <Icon
          size={12}
          strokeWidth={2.5}
          style={{ color: accent ? GREEN : 'rgba(0,0,0,.35)', flexShrink: 0 }}
        />
        <span style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 'clamp(7.5px, 1.5vw, 8.5px)',
          fontWeight: 700,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: accent ? GREEN : DARK,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {label}
        </span>
      </div>
      {/* Value */}
      <span
        className="metric-value"
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 'clamp(0.58rem, 2.4vw, 0.72rem)',
          fontWeight: 700,
          fontStyle: 'normal',
          lineHeight: 1.25,
          color: accent ? GREEN : DARK,
          letterSpacing: '-0.02em',
          maxWidth: '100%',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          wordBreak: 'break-word',
        }}
      >
        {String(value ?? '')}
      </span>
    </div>
  );
}

export function ProjectCard({ project, index, onDetails }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [hovered, setHovered] = useState(false);

  const metrics = [
    project.palier_investissement   && { icon: Banknote,   label: 'Investissement', value: project.palier_investissement,   accent: false },
    project.estimation_tri_moyen_pct && { icon: TrendingUp, label: 'TRI estimé',     value: project.estimation_tri_moyen_pct, accent: true  },
    project.delai_roi                && { icon: Clock,       label: 'Délai ROI',      value: project.delai_roi,                accent: false },
  ].filter(Boolean);

  return (
    <>
      <style>{CSS}</style>
      <motion.div
        ref={ref}
        className="project-card-root"
        initial={{ opacity: 0, y: 28 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.58, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
        style={{ height: '100%' }}
      >
        <div
          className="project-card-surface"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={() => onDetails?.(project)}
          role="article"
          aria-label={project.intitule_projet}
          style={{
            position: 'relative',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 'clamp(14px, 2vw, 18px)',
            background: '#ffffff',
            border: `1.5px solid ${hovered ? 'rgba(0,98,51,.22)' : 'rgba(0,0,0,.075)'}`,
            boxShadow: hovered
              ? '0 16px 52px rgba(0,98,51,.10), 0 4px 16px rgba(0,0,0,.07)'
              : '0 1px 3px rgba(0,0,0,.04), 0 4px 14px rgba(0,0,0,.05)',
            transform: hovered ? 'translateY(-5px)' : 'translateY(0)',
            transition: 'border-color .28s ease, box-shadow .32s ease, transform .3s cubic-bezier(0.22,1,0.36,1)',
            cursor: 'pointer',
            overflow: 'hidden',
          }}
        >
          {/* Top green accent line */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 'clamp(2px, 0.5vw, 2.5px)',
            background: `linear-gradient(90deg, transparent 0%, ${GREEN} 40%, #00a050 60%, transparent 100%)`,
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'scaleX(1)' : 'scaleX(0.3)',
            transformOrigin: 'center',
            transition: 'opacity .3s ease, transform .4s cubic-bezier(0.22,1,0.36,1)',
            zIndex: 2,
          }} />

          <div className="project-card-container" style={{ 
            padding: 'clamp(20px, 2vw, 26px)', 
            display: 'flex', 
            flexDirection: 'column', 
            gap: 14, 
            height: '100%' 
          }}>

            {/* Org + Status */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
              <OrgBadge src={project.organisme_source} />
              {project.etat_disponibilite_projet && <StatusBadge status={project.etat_disponibilite_projet} />}
            </div>

            {/* Sector — 1 line, ellipsis */}
            {(project.secteur || project.secteur_unifie) && (
              <span style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 'clamp(7.5px, 1.5vw, 8.5px)',
                fontWeight: 700,
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: GREEN,
                background: 'rgba(0,98,51,.07)',
                border: '1px solid rgba(0,98,51,.15)',
                padding: '4px 12px',
                borderRadius: 100,
                alignSelf: 'flex-start',
                lineHeight: 1.4,
                maxWidth: '100%',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                display: 'inline-block',
              }}>
                {project.secteur_unifie || project.secteur}
              </span>
            )}

            {/* Title — max 2 lines, ellipsis, responsive */}
            <h3 className="project-title" style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 'clamp(0.95rem, 1.2vw, 1.07rem)',
              fontWeight: 600,
              fontStyle: 'normal',
              lineHeight: 1.38,
              color: DARK,
              margin: 0,
              letterSpacing: '-0.015em',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minHeight: '2.76em',
            }}>
              {project.intitule_projet || ''}
            </h3>

            {/* Description — max 2 lines, responsive */}
            {project.description && (
              <p className="project-description" style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: '12.5px',
                lineHeight: 1.75,
                color: DARK,
                margin: 0,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                minHeight: '2.625rem',
              }}>
                {project.description}
              </p>
            )}
            {!project.description && <div style={{ minHeight: '2.625rem' }} aria-hidden />}

            <div style={{ 
              height: 1, 
              flexShrink: 0, 
              background: 'linear-gradient(to right, transparent, rgba(0,0,0,.08) 20%, rgba(0,0,0,.08) 80%, transparent)' 
            }} />

            {/* Metrics — Responsive */}
            {metrics.length > 0 && (
              <div className="project-metrics">
                {metrics.map((m, i) => (
                  <div key={m.label} style={{ position: 'relative', flex: '1 1 0', minWidth: 0 }}>
                    {/* Vertical separator (desktop only) */}
                    {i < metrics.length - 1 && (
                      <div className="metric-divider" aria-hidden />
                    )}
                    <Metric
                      icon={m.icon}
                      label={m.label}
                      value={m.value}
                      accent={m.accent}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Location — responsive */}
            {[project.region, project.organisme_source].filter(Boolean).length > 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                <MapPin size={11} style={{ color: GREEN, flexShrink: 0 }} strokeWidth={2.5} />
                <span
                  className="project-location-text"
                  style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 'clamp(10px, 1.5vw, 11px)',
                  fontWeight: 500,
                  color: DARK,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
                >
                  {[project.region, project.organisme_source].filter(Boolean).join(' · ')}
                </span>
              </div>
            ) : (
              <div style={{ minHeight: 18 }} aria-hidden />
            )}

            {/* CTA */}
            <div style={{ marginTop: 'auto', paddingTop: 4 }}>
              <button
                type="button"
                className="project-cta"
                onClick={(e) => { e.stopPropagation(); onDetails?.(project); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  width: '100%',
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: hovered ? '#fff' : GREEN,
                  padding: '11px 20px',
                  borderRadius: 'clamp(8px, 1.5vw, 10px)',
                  border: `1.5px solid ${hovered ? 'transparent' : 'rgba(0,98,51,.22)'}`,
                  background: hovered ? `linear-gradient(135deg, ${GREEN} 0%, #004d20 100%)` : 'rgba(0,98,51,.06)',
                  cursor: 'pointer',
                  boxShadow: hovered ? '0 8px 24px rgba(0,98,51,.28)' : 'none',
                  transition: 'all .28s cubic-bezier(0.22,1,0.36,1)',
                }}
              >
                Voir la fiche <ArrowUpRight size={13} strokeWidth={2.5} />
              </button>
            </div>

          </div>
        </div>
      </motion.div>
    </>
  );
}