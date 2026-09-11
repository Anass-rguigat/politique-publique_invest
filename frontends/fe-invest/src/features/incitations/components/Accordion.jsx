import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { G, RULE, DARK } from './IncitationsStyles';

export default function Accordion({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      {items.map((item, i) => {
        const isOpen = open === item.id;
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }} transition={{ delay: i * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={`ip-acc${isOpen ? ' open' : ''}`}
          >
            <button className="ip-acc-btn" onClick={() => setOpen(isOpen ? null : item.id)}>
              <span style={{
                flexShrink: 0, width: 24, height: 24, borderRadius: 7,
                border: `1px solid ${isOpen ? G : RULE}`,
                background: isOpen ? G : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 800,
                color: isOpen ? '#fff' : DARK, letterSpacing: '.02em',
                transition: 'all .2s',
              }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span style={{ flex: 1, fontFamily: "'DM Sans',sans-serif", fontSize: 14.5, fontWeight: 600, color: isOpen ? G : DARK, transition: 'color .2s', textAlign: 'left', lineHeight: 1.35 }}>
                {item.title}
              </span>
              <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25 }} style={{ flexShrink: 0 }}>
                <ChevronDown size={15} style={{ color: isOpen ? G : DARK }} />
              </motion.div>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key="b" initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  style={{ overflow: 'hidden' }}
                >
                  <div style={{ padding: '4px 22px 22px 62px', borderTop: `1px solid ${RULE}` }}>
                    <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, fontWeight: 400, lineHeight: 1.85, color: 'rgba(15,23,42,0.9)', margin: '14px 0 0', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
