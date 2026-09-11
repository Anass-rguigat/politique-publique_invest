import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { CSS, DARK } from './components/IncitationsStyles';
import HeroSection from './components/HeroSection';
import PrimesSection from './components/PrimesSection';
import PrimeTpmeSection from './components/PrimeTpmeSection';
import ExonerationsSection from './components/ExonerationsSection';
import CRISection from './components/CRISection';
import RapportsSection from './components/RapportsSection';

/**
 * Incitations page: sections as components in features/incitations/components/.
 */
export default function IncitationsPage() {
  const heroRef = useRef(null);
  const s2Ref = useRef(null);
  const s3Ref = useRef(null);
  const s4Ref = useRef(null);
  const s5Ref = useRef(null);
  const s6Ref = useRef(null);

  const heroIn = useInView(heroRef, { once: true, margin: '-60px' });
  const s2In = useInView(s2Ref, { once: true, margin: '-60px' });
  const s3In = useInView(s3Ref, { once: true, margin: '-60px' });
  const s4In = useInView(s4Ref, { once: true, margin: '-60px' });
  const s5In = useInView(s5Ref, { once: true, margin: '-60px' });
  const s6In = useInView(s6Ref, { once: true, margin: '-60px' });

  const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <>
      <style>{CSS}</style>
      <div style={{ background: '#fff', color: DARK, fontFamily: "'DM Sans',sans-serif", position: 'relative', overflow: 'hidden' }}>
        <div className="ip-noise" />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 1360, margin: '0 auto', padding: '0 clamp(1.25rem,5vw,3.5rem)' }}>
          <HeroSection sectionRef={heroRef} heroIn={heroIn} go={go} />
          <PrimesSection sectionRef={s2Ref} inV={s2In} />
          <PrimeTpmeSection sectionRef={s3Ref} inV={s3In} />
          <ExonerationsSection sectionRef={s4Ref} inV={s4In} />
          <CRISection sectionRef={s5Ref} inV={s5In} />
          <RapportsSection sectionRef={s6Ref} inV={s6In} />
        </div>
      </div>
    </>
  );
}
