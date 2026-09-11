import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { fetchAccordsHero } from '../../../api/contentApi';
import { usePageHero } from '../../../hooks/usePageHero';
import Eyebrow from './Eyebrow';
import { GREEN, GREEN_L, GREEN_M } from './Constants';

function fmt(n) {
  if (n == null || Number.isNaN(Number(n))) return '—';
  return Number(n).toLocaleString('fr-FR');
}

export default function HeroSection({
  paysWithAccordsCount,
  accordsNodesCount,
  statsLoading = false,
  onRefresh,
  previewMode = false,
  previewData = null,
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const resolved = previewMode ? true : inView;
  const { data: display } = usePageHero({
    previewMode,
    previewData,
    fetchFn: fetchAccordsHero,
  });
  const kicker = (display?.kicker || '').trim();
  const title = (display?.title || '').trim();
  const accent = (display?.accent || '').trim();
  const description = (display?.description || '').trim();

  const loading = previewMode ? false : statsLoading;
  const showStats = !previewMode && (loading || paysWithAccordsCount != null || accordsNodesCount != null);
  const stats = [
    { val: loading ? '…' : fmt(paysWithAccordsCount), label: 'Pays Partenaires' },
    { val: loading ? '…' : fmt(accordsNodesCount), label: 'Accords Recensés' },
  ];

  return (
    <section
      ref={ref}
      className={previewMode ? 'ac-hero-section--preview' : undefined}
      style={{
        background: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
        padding: 'clamp(6rem,11vw,9rem) 0 clamp(3rem,6vw,5rem)',
      }}
    >
      <div className="ac-noise" />
      <div style={{ position: 'absolute', top: '-5%', right: '-5%', width: '50%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.04) 0%,transparent 68%)', pointerEvents: 'none', filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', bottom: '-8%', left: '-8%', width: '40%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,98,51,0.025) 0%,transparent 70%)', pointerEvents: 'none', filter: 'blur(50px)' }} />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
        <div style={{ maxWidth: 660 }}>
          {kicker ? (
            <motion.div initial={{ opacity: 0, y: 14 }} animate={resolved ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
              <Eyebrow text={kicker} />
            </motion.div>
          ) : null}
          {title ? (
            <motion.h1 initial={{ opacity: 0, y: 28 }} animate={resolved ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.82, delay: 0.08, ease: [0.16, 1, 0.3, 1] }} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2rem,4.2vw,3.6rem)', fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em', color: '#0f172a', margin: '0 0 8px' }}>
              {title}
            </motion.h1>
          ) : null}
          {accent ? (
            <motion.h1 initial={{ opacity: 0, y: 28 }} animate={resolved ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.82, delay: 0.14, ease: [0.16, 1, 0.3, 1] }} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(2rem,4.2vw,3.6rem)', fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em', color: GREEN, margin: 0 }}>
              {accent}
            </motion.h1>
          ) : null}
          {(title || accent) ? (
            <motion.div initial={{ scaleX: 0 }} animate={resolved ? { scaleX: 1 } : {}} transition={{ duration: 0.55, delay: 0.26, ease: [0.22, 1, 0.36, 1] }} style={{ height: 1, width: 60, marginBottom: 22, marginTop: 8, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }} />
          ) : null}
          {description ? (
            <motion.p initial={{ opacity: 0, y: 14 }} animate={resolved ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.32, ease: [0.22, 1, 0.36, 1] }} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px,1.4vw,15.5px)', lineHeight: 1.82, color: '#0f172a', maxWidth: 500, marginBottom: 32 }}>
              {description}
            </motion.p>
          ) : null}
          {showStats ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={resolved ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.5, delay: 0.42 }} style={{ display: 'flex', gap: 28, flexWrap: 'wrap', alignItems: 'center', marginBottom: 18 }}>
            {stats.map((s) => (
              <div key={s.label}>
                <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,2.6vw,2.2rem)', fontWeight: 700, lineHeight: 1, background: `linear-gradient(135deg,${GREEN_L} 0%,${GREEN} 50%,${GREEN_M} 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', letterSpacing: '-0.02em' }}>{s.val}</div>
                <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: '.22em', textTransform: 'uppercase', color: '#0f172a', marginTop: 3 }}>{s.label}</div>
              </div>
            ))}
          </motion.div>
          ) : null}
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(to right,transparent,rgba(0,0,0,0.07) 25%,rgba(0,0,0,0.07) 75%,transparent)' }} />
    </section>
  );
}
