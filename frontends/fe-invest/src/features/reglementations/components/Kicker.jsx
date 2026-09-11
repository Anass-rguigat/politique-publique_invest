import { motion } from 'framer-motion';
import { DARK } from './ReglementationsConstants';

export default function Kicker({ text, inView: iv }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={iv ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14 }}>
      <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,.32))' }} />
        <div className="rgl-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
      </div>
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: DARK }}>{text}</span>
    </motion.div>
  );
}
