import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, ChevronDown } from 'lucide-react';
import { GREEN, GREEN_SOFT } from './Constants';
import { resolveFileUrl } from '../../../api/contentApi';

export default function AccordCard({ accord, index }) {
  const [open, setOpen] = useState(false);
  const fileHref = resolveFileUrl(accord.url || '');
  const hasLink = !!fileHref && fileHref !== '#';
  return (
    <motion.div className="ac-accord-row" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.4) }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '13px 17px', background: 'transparent', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
        <span style={{ width: 26, height: 26, borderRadius: 8, flexShrink: 0, background: 'rgba(0,98,51,0.08)', border: '1px solid rgba(0,98,51,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, color: GREEN }}>{index + 1}</span>
        <span style={{ flex: 1, fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: '#0f172a', lineHeight: 1.45 }}>{accord.name}</span>
        {hasLink && <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'rgba(0,98,51,0.45)', flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4 }}><ExternalLink size={9} /> Lien</span>}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.18 }}><ChevronDown size={14} style={{ color: '#0f172a', flexShrink: 0 }} /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} style={{ overflow: 'hidden' }}>
            <div style={{ padding: '11px 17px 15px 57px', borderTop: '1px solid rgba(15,23,42,0.07)' }}>
              {hasLink ? (
                <a href={fileHref} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 20px', borderRadius: 100, background: GREEN_SOFT, border: '1px solid rgba(0,98,51,0.25)', fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, color: GREEN, textDecoration: 'none', letterSpacing: '.04em', transition: 'all .2s' }}><ExternalLink size={11} /> Accéder au texte officiel</a>
              ) : (
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 11, color: '#0f172a', fontStyle: 'italic' }}>Lien officiel non disponible</span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
