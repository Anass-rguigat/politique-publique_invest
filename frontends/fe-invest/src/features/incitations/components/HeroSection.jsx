import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight, TrendingUp, Flag, Globe, Building2 } from 'lucide-react';
import TiltCard from './TiltCard';
import { G, DARK, HERO_CARD_GRADIENTS, HERO_CARD_GLOW } from './IncitationsStyles';

const HERO_CARDS = [
  { id: 's2', label: "Le dispositif de soutien principal à l'investissement", icon: TrendingUp },
  { id: 's3', label: 'Le dispositif de soutien spécifique dédié aux projets stratégiques', icon: Flag },
  { id: 's4', label: "Le dispositif de soutien spécifique au développement des entreprises marocaines à l'international", icon: Globe },
  { id: 's5', label: 'Le dispositif de soutien spécifique dédié aux très petites, petites et moyennes entreprises', icon: Building2 },
];

export default function HeroSection({ sectionRef, heroIn, go }) {
  const localRef = useRef(null);
  const setRef = (el) => {
    localRef.current = el;
    if (sectionRef) sectionRef.current = el;
  };
  const inView = useInView(localRef, { once: true, margin: '-60px' });
  const resolved = heroIn ?? inView;

  return (
    <section ref={setRef} style={{ padding: 'clamp(7.5rem,11vw,9.5rem) 0 clamp(3rem,5vw,5rem)', position: 'relative' }}>
      <div style={{ marginBottom: 'clamp(1.5rem,3vw,2.5rem)' }}>
        <motion.h1
          initial={{ opacity: 0, y: 24 }} animate={resolved ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 'clamp(2rem,5vw,4.2rem)',
            fontWeight: 600,
            lineHeight: 1.1,
            letterSpacing: '-.025em',
            color: DARK,
            margin: '0 0 12px',
          }}
        >
          Incitations &amp;{' '}<span style={{ color: G, fontWeight: 600 }}>Dispositifs</span>
        </motion.h1>

        <motion.div
          initial={{ scaleX: 0 }} animate={resolved ? { scaleX: 1 } : {}}
          transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: 1, width: 52, marginBottom: 14, background: `linear-gradient(to right,${G},transparent)`, transformOrigin: 'left' }}
        />

        <motion.blockquote
          initial={{ opacity: 0, y: 12 }}
          animate={resolved ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.55, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ margin: 0, padding: 'clamp(10px,2vw,12px) 0 clamp(16px,3vw,20px) 0', width: '100%' }}
        >
          <p style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 'clamp(14px,1.5vw,17px)',
            fontWeight: 400,
            lineHeight: 1.78,
            color: 'rgba(15,23,42,0.9)',
            margin: '0 0 18px',
            letterSpacing: '-.01em',
            maxWidth: 760,
            textAlign: 'justify',
            textWrap: 'pretty',
            overflowWrap: 'anywhere',
            hyphens: 'auto',
          }}>
            Aujourd'hui, Nous misons sur l'investissement productif en tant que levier essentiel pour la relance de l'économie nationale et l'ancrage du Maroc dans les secteurs prometteurs.
          </p>
          <p style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 'clamp(14px,1.5vw,17px)',
            fontWeight: 400,
            lineHeight: 1.78,
            color: 'rgba(15,23,42,0.9)',
            margin: 0,
            letterSpacing: '-.01em',
            maxWidth: 760,
            textAlign: 'justify',
            textWrap: 'pretty',
            overflowWrap: 'anywhere',
            hyphens: 'auto',
          }}>
            À cet égard, Notre souhait est que la nouvelle Charte Nationale de l'Investissement donne une impulsion tangible à l'attractivité du Maroc pour les investissements privés, tant nationaux qu'étrangers.
          </p>
          <footer style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid rgba(15,23,42,0.08)' }}>
            <cite style={{
              fontStyle: 'normal',
              fontFamily: "'DM Sans',sans-serif",
              fontSize: 'clamp(11px,1.1vw,12.5px)',
              fontWeight: 500,
              color: '#64748b',
              lineHeight: 1.5,
            }}>
              Extrait du Discours de Sa Majesté Le Roi, Que Dieu L'Assiste, au Parlement à l'occasion de l'ouverture de la 1ère session de la 2ème année législative de la 11ème législature — 14 octobre 2022
            </cite>
          </footer>
        </motion.blockquote>
      </div>

      {/* Hero cards grid — uses CSS class for responsive columns */}
      <div className="ip-hero-grid">
        {HERO_CARDS.map((c, i) => {
          const Icon = c.icon;
          const gi = i % HERO_CARD_GRADIENTS.length;
          return (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 28 }} animate={resolved ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.65, delay: 0.3 + i * 0.09, ease: [0.16, 1, 0.3, 1] }}
              style={{ display: 'flex', minHeight: 'clamp(160px,20vw,200px)' }}
            >
              <TiltCard
                className="ip-hcard"
                onClick={() => go(c.id)}
                style={{ background: HERO_CARD_GRADIENTS[gi], display: 'flex', flexDirection: 'column', width: '100%' }}
              >
                {/* Glow blobs */}
                <div style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: '50%', background: `radial-gradient(circle, ${HERO_CARD_GLOW[gi]} 0%, transparent 68%)`, pointerEvents: 'none', zIndex: 1 }} />
                <div style={{ position: 'absolute', bottom: -30, left: -30, width: 110, height: 110, borderRadius: '50%', background: `radial-gradient(circle, ${HERO_CARD_GLOW[gi]} 0%, transparent 70%)`, opacity: 0.5, pointerEvents: 'none', zIndex: 1 }} />
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.13), transparent)', zIndex: 3 }} />

                <div style={{ position: 'relative', zIndex: 4, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 18, flex: 1, minHeight: 0 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={24} strokeWidth={1.8} style={{ color: 'rgba(255,255,255,0.95)' }} />
                  </div>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px,1.15vw,15px)', fontWeight: 600, color: '#ffffff', lineHeight: 1.35, margin: 0, letterSpacing: '-.01em', flex: 1 }}>
                    {c.label}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 'auto', flexShrink: 0 }}>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 700, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.9)' }}>Explorer</span>
                    <ArrowUpRight size={14} style={{ color: 'rgba(255,255,255,0.9)', flexShrink: 0 }} />
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}