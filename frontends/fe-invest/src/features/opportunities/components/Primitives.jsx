import { motion } from 'framer-motion';
import { DARK, GREEN, getOrganismeAbbr } from '../constants';

function ScanLine() {
  return (
    <div style={{ position: 'relative', width: 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,.32))' }} />
      <div className="op-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
    </div>
  );
}

export function Kicker({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 16 }}>
      <ScanLine />
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 600, letterSpacing: '0.32em', textTransform: 'uppercase', color: DARK }}>
        {children}
      </span>
    </div>
  );
}

export function GreenRule({ w = 52, mt = 18 }) {
  return <div style={{ height: 1, width: w, marginTop: mt, background: `linear-gradient(to right,${GREEN},transparent)` }} />;
}

export function SectionHeader({ kicker, title, accent, delay = 0, inView, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 'clamp(2rem,4vw,3.5rem)' }}>
      <div>
        <motion.div initial={{ opacity: 0, y: 14 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
          <Kicker>{kicker}</Kicker>
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.78, delay: delay + 0.08, ease: [0.16, 1, 0.3, 1] }}
          style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.5rem,3.2vw,2.5rem)', fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.02em', color: DARK, margin: 0 }}
        >
          {title}{' '}<span style={{ color: GREEN }}>{accent}</span>
        </motion.h2>
        <motion.div
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : {}}
          transition={{ duration: 0.55, delay: delay + 0.24, ease: [0.22, 1, 0.36, 1] }}
          style={{ height: 1, width: 52, marginTop: 18, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: 'left' }}
        />
      </div>
      {right && (
        <motion.div initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}} transition={{ duration: 0.4, delay: delay + 0.3 }}>
          {right}
        </motion.div>
      )}
    </div>
  );
}

export function Badge({ icon: Icon, label }) {
  const GREEN_DIM = 'rgba(0,98,51,0.18)';
  const GREEN_SOFT = 'rgba(0,98,51,0.08)';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 16px', borderRadius: 8, border: `1px solid ${GREEN_DIM}`, background: GREEN_SOFT }}>
      {Icon && <Icon size={13} style={{ color: GREEN }} />}
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, color: 'rgba(0,98,51,0.8)', letterSpacing: '0.06em' }}>{label}</span>
    </div>
  );
}

export function StatusBadge({ status }) {
  const cls = status === 'Ouvert' ? 'op-s-open' : status === 'Clôture proche' ? 'op-s-close' : 'op-s-study';
  return (
    <span className={cls} style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9.5, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', padding: '3px 10px', borderRadius: 100, whiteSpace: 'nowrap' }}>
      {status}
    </span>
  );
}

export function OrgBadge({ src }) {
  const abbr = getOrganismeAbbr(src);
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 30, height: 30, borderRadius: 8, background: `${GREEN}18`, border: `1px solid ${GREEN}33`, fontFamily: "'DM Sans',sans-serif", fontSize: 8.5, fontWeight: 800, color: GREEN, letterSpacing: '0.04em', flexShrink: 0 }}>
      {abbr}
    </span>
  );
}
