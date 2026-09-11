import { motion } from 'framer-motion';
import Kicker from './Kicker';
import { G, DARK } from './IncitationsStyles';

export default function Heading({ kicker, title, green, sub, step, inV }) {
  return (
    <div style={{ marginBottom: 'clamp(2rem,4vw,3.5rem)' }}>
      {step && (
        <motion.div initial={{ opacity: 0, x: -10 }} animate={inV ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.4 }} className="ip-step">
          <span className="ip-step-dot">
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 8, fontWeight: 800, color: '#fff', letterSpacing: '.04em' }}>{step}</span>
          </span>
          {kicker}
        </motion.div>
      )}
      {!step && (
        <motion.div initial={{ opacity: 0, y: 14 }} animate={inV ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55 }}>
          <Kicker label={kicker} />
        </motion.div>
      )}
      <motion.h2
        initial={{ opacity: 0, y: 18 }} animate={inV ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.7, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
        style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.6rem,3.2vw,2.6rem)', fontWeight: 600, lineHeight: 1.15, letterSpacing: '-.022em', color: DARK, margin: 0 }}
      >
        {title}{green ? <><span style={{ color: G }}> {green}</span></> : null}
      </motion.h2>
      {sub && (
        <motion.p initial={{ opacity: 0 }} animate={inV ? { opacity: 1 } : {}} transition={{ duration: 0.5, delay: 0.2 }}
          style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14.5, fontWeight: 400, color: 'rgba(15,23,42,0.9)', marginTop: 12, lineHeight: 1.78, maxWidth: 540, textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
          {sub}
        </motion.p>
      )}
      <motion.div initial={{ scaleX: 0 }} animate={inV ? { scaleX: 1 } : {}} transition={{ duration: 0.55, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
        style={{ height: 1, width: 52, marginTop: 20, background: `linear-gradient(to right,${G},transparent)`, transformOrigin: 'left' }} />
    </div>
  );
}
