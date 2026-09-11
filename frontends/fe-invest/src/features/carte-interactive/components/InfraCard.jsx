import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { Globe, ExternalLink } from 'lucide-react';
import { GREEN, WHITE, DARK, getTypeBadge } from './Constants';

export default function InfraCard({ item, index }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-8px' });
  const [hov, setHov] = useState(false);
  const typeLabel = item.typeName || item.type;
  const typeBadge = getTypeBadge(item.type);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: 16 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.38, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="ci2-card"
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', alignItems: 'stretch', minHeight: 116, flexShrink: 0 }}
    >
      {/* Thumbnail */}
      <div
        className="ci2-infra-card-img"
        style={{ width: 130, minWidth: 130, alignSelf: 'stretch', position: 'relative', overflow: 'hidden', flexShrink: 0 }}
      >
        <img
          src={item.img}
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease, filter 0.4s',
            transform: hov ? 'scale(1.07)' : 'scale(1)',
            filter: hov ? 'brightness(0.72)' : 'brightness(0.62)',
          }}
          onError={(e) => { e.target.src = `https://picsum.photos/seed/${item.id}/300/300`; }}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,rgba(15,23,42,0.18),transparent 60%)' }} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0, padding: 'clamp(10px,2vw,12px) 14px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 5 }}>
        <div>
          <span style={{ display: 'inline-flex', alignItems: 'center', padding: '2px 8px', borderRadius: 100, fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', fontFamily: "'DM Sans',sans-serif", background: typeBadge.bg, border: `1px solid ${typeBadge.bdr}`, color: typeBadge.txt, marginBottom: 5 }}>
            {typeLabel}
          </span>
          <h4 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(12px,2vw,13px)', fontWeight: 700, lineHeight: 1.25, color: DARK, margin: '0 0 5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {item.name}
          </h4>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, lineHeight: 1.65, color: DARK, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {item.desc}
          </p>
        </div>
        <a
          href={item.website}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 5, alignSelf: 'flex-start', padding: '5px 12px', borderRadius: 8, background: `linear-gradient(135deg,${GREEN} 0%,#004d20 100%)`, color: WHITE, fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', textDecoration: 'none', boxShadow: '0 3px 10px rgba(0,98,51,0.22)', transition: 'all 0.18s' }}
          onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 5px 18px rgba(0,98,51,0.38)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 3px 10px rgba(0,98,51,0.22)'; e.currentTarget.style.transform = 'none'; }}
        >
          <Globe size={9} /> Découvrir <ExternalLink size={9} />
        </a>
      </div>
    </motion.div>
  );
}