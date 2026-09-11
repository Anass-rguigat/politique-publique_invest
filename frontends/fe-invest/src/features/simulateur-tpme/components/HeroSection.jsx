import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { usePageHero } from '../../../hooks/usePageHero';
import { fetchSimulateurTpmeHero } from '../../../api/contentApi';

const GREEN = '#006233';

function Eyebrow({ text }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14, justifyContent: 'flex-start' }}>
      <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
        <div className="scan-line" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
      </div>
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 700, letterSpacing: '0.34em', textTransform: 'uppercase', background: 'linear-gradient(135deg,#00a050,#006233 50%,#008844)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{text}</span>
    </div>
  );
}

const FALLBACK = {
  kicker: 'Dispositif TPME · Royaume du Maroc',
  title: 'Simulateur — Prime',
  accent: "d'Investissement TPME",
  description: "Ce service permet de calculer la prime à l'investissement accordée dans le cadre du dispositif TPME prévu par la charte de l'investissement",
};

export default function HeroSection({ previewMode = false, previewData = null }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const { data } = usePageHero({ previewMode, previewData, fetchFn: fetchSimulateurTpmeHero });
  const hero = data || FALLBACK;

  return (
    <section ref={ref} style={{ background: '#ffffff', position: 'relative', overflow: 'hidden', padding: 'clamp(6rem,11vw,9rem) 0 clamp(3rem,6vw,5rem)' }}>
      <div className="noise" />
      <div style={{ position: 'absolute', top: '-5%', right: '-5%', width: '50%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.04) 0%,transparent 68%)', pointerEvents: 'none', filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', bottom: '-8%', left: '-8%', width: '40%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.025) 0%,transparent 70%)', pointerEvents: 'none', filter: 'blur(50px)' }} />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        <div style={{ maxWidth: 640 }}>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <Eyebrow text={hero.kicker || FALLBACK.kicker} />
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 28 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.82, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2rem,4.2vw,3.6rem)', fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em', color: '#0f172a', margin: '0 0 8px' }}>
            {hero.title || FALLBACK.title}
          </motion.h1>
          <motion.h1 initial={{ opacity: 0, y: 28 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.82, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2rem,4.2vw,3.6rem)', fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em', color: GREEN, margin: 0 }}>
            {hero.accent || FALLBACK.accent}
          </motion.h1>
          <motion.div initial={{ scaleX: 0 }} animate={inView ? { scaleX: 1 } : {}} transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
            style={{ height: 1, width: 60, marginBottom: 24, marginTop: 8, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }} />
          <motion.p initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px,1.4vw,15.5px)', lineHeight: 1.82, color: '#0f172a', maxWidth: 500, marginBottom: 36 }}>
            {hero.description || FALLBACK.description}
          </motion.p>
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right,transparent,rgba(0,0,0,0.07) 25%,rgba(0,0,0,0.07) 75%,transparent)' }} />
    </section>
  );
}
