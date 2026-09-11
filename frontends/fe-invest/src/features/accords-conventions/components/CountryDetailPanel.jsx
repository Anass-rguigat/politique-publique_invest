import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Globe } from 'lucide-react';
import FlagImage from './FlagImage';
import AccordCard from './AccordCard';
import { GREEN, SEL_COLOR } from './Constants';

export default function CountryDetailPanel({ country, onClose, panelRef }) {
  return (
    <div ref={panelRef} style={{ scrollMarginTop: 80 }}>
      <AnimatePresence mode="wait">
        {country ? (
          <motion.div key={country.id} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="ac-card" style={{ borderColor: 'rgba(220,38,38,0.22)', boxShadow: '0 16px 60px rgba(0,0,0,0.07), 0 0 0 1px rgba(220,38,38,0.10)' }}>
            <div className="ac-noise" />
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom,transparent,rgba(220,38,38,0.55),transparent)', zIndex: 2 }} />
            <div style={{ padding: 'clamp(18px,3vw,28px)', borderBottom: '1px solid rgba(15,23,42,0.07)', position: 'relative', zIndex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18, flex: 1, minWidth: 0 }}>
                <div style={{ width: 84, height: 56, borderRadius: 10, flexShrink: 0, overflow: 'hidden', background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FlagImage iso2={country.iso2} size={50} radius={0} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 7 }}><MapPin size={10} style={{ color: SEL_COLOR, flexShrink: 0 }} /><span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '.28em', textTransform: 'uppercase', color: SEL_COLOR, opacity: 0.9 }}>Pays sélectionné</span></div>
                  <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(1.3rem,2.5vw,2rem)', fontWeight: 600, lineHeight: 1.15, color: '#0f172a', margin: '0 0 10px', letterSpacing: '-0.02em' }}>{country.name}</h2>
                  {country.description && <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#0f172a', lineHeight: 1.8, maxWidth: 580, margin: 0, whiteSpace: 'pre-line' }}>{country.description}</p>}
                </div>
              </div>
              <button type="button" onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, flexShrink: 0, background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.10)', color: '#0f172a', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all .2s' }} onMouseEnter={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.07)'; e.currentTarget.style.borderColor = 'rgba(220,38,38,0.25)'; e.currentTarget.style.color = '#dc2626'; }} onMouseLeave={e => { e.currentTarget.style.background = 'rgba(15,23,42,0.04)'; e.currentTarget.style.borderColor = 'rgba(15,23,42,0.10)'; e.currentTarget.style.color = '#0f172a'; }}><X size={14} /></button>
            </div>
            <div style={{ padding: 'clamp(16px,2.5vw,24px)', position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}><span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '.3em', textTransform: 'uppercase', color: '#0f172a' }}>{country.accords?.length || 0} accord{(country.accords?.length || 0) !== 1 ? 's' : ''} enregistré{(country.accords?.length || 0) !== 1 ? 's' : ''}</span><div style={{ flex: 1, height: 1, background: 'linear-gradient(to right,rgba(15,23,42,0.08),transparent)' }} /></div>
              {!country.accords?.length ? <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: '#0f172a', padding: '16px 0', margin: 0 }}>Aucun accord enregistré pour ce pays.</p> : <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{country.accords.map((a, i) => <AccordCard key={a.id || i} accord={a} index={i} />)}</div>}
            </div>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ padding: '44px 24px', textAlign: 'center', border: '1px dashed rgba(0,98,51,0.18)', borderRadius: 18, background: 'rgba(0,98,51,0.02)' }}>
            <Globe size={30} style={{ color: 'rgba(0,98,51,0.2)', margin: '0 auto 12px', display: 'block' }} />
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: '1.05rem', fontWeight: 600, color: '#0f172a', margin: '0 0 5px' }}>Sélectionnez un pays sur la carte</p>
            <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#0f172a', lineHeight: 1.7, margin: 0 }}>Les pays en <span style={{ color: GREEN, fontWeight: 600 }}>vert</span> ont des accords avec le Maroc — cliquez pour voir les détails</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
