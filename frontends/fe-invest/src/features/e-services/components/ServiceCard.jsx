import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ExternalLink, ArrowUpRight } from 'lucide-react';
import { GREEN, GREEN_SOFT, GREEN_DIM, DARK, DARK_08 } from './EServicesStyles';

export default function ServiceCard({ service, index }) {
  const ref   = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-8px' });
  const isExt  = service.url && !service.url.startsWith('/');

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.38, delay: index * 0.03, ease: [0.22, 1, 0.36, 1] }}
      className="es2-card"
    >
      {/* Accent bar — vertical on desktop, horizontal on mobile via CSS */}
      <div
        className="es2-card-accent"
        style={{
          width: 4,
          flexShrink: 0,
          background: `linear-gradient(180deg,${GREEN},rgba(0,98,51,0.2))`,
        }}
      />

      {/* Content */}
      <div
        className="es2-card-body"
        style={{
          flex: 1,
          minWidth: 0,
          padding: 'clamp(14px,2vw,18px) clamp(14px,2vw,20px)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          borderRight: `1px solid ${DARK_08}`,
        }}
      >
        <h3 style={{
          fontFamily: "'DM Sans',sans-serif",
          fontSize: 'clamp(13px,1.3vw,14.5px)',
          fontWeight: 700, lineHeight: 1.3, color: DARK, margin: 0,
        }}>
          {service.title}
        </h3>

        {service.org && (
          <div style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 11, fontWeight: 600, color: GREEN, letterSpacing: '0.02em',
          }}>
            {service.org}
          </div>
        )}

        <p style={{
          fontFamily: "'DM Sans',sans-serif",
          fontSize: 12.5, lineHeight: 1.7, color: DARK, margin: 0,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {service.desc}
        </p>
      </div>

      {/* Action button */}
      {service.url && (
        <div
          className="es2-card-action"
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '0 clamp(12px,2vw,20px)',
            flexShrink: 0,
            borderLeft: `1px solid ${DARK_08}`,
          }}
        >
          {isExt ? (
            <a
              href={service.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '9px 18px', borderRadius: 10,
                background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`,
                color: GREEN, fontFamily: "'DM Sans',sans-serif",
                fontSize: 12, fontWeight: 700,
                textDecoration: 'none', whiteSpace: 'nowrap',
                transition: 'all 0.18s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,98,51,0.12)'; e.currentTarget.style.borderColor = 'rgba(0,98,51,0.42)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = GREEN_SOFT; e.currentTarget.style.borderColor = GREEN_DIM; e.currentTarget.style.transform = 'none'; }}
            >
              Accéder <ExternalLink size={12} />
            </a>
          ) : (
            <Link
              to={service.url}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '9px 18px', borderRadius: 10,
                background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`,
                color: GREEN, fontFamily: "'DM Sans',sans-serif",
                fontSize: 12, fontWeight: 700,
                textDecoration: 'none', whiteSpace: 'nowrap',
                transition: 'all 0.18s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,98,51,0.12)'; e.currentTarget.style.borderColor = 'rgba(0,98,51,0.42)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = GREEN_SOFT; e.currentTarget.style.borderColor = GREEN_DIM; }}
            >
              Accéder <ArrowUpRight size={12} />
            </Link>
          )}
        </div>
      )}
    </motion.div>
  );
}