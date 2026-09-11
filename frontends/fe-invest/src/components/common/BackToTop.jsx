import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

const GREEN = '#006233';
const GREEN_DARK = '#004d20';

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          onClick={scrollToTop}
          style={{
            position: 'fixed',
            bottom: 24,
            left: 24,
            zIndex: 40,
            width: 48,
            height: 48,
            padding: 0,
            borderRadius: 14,
            border: '1px solid rgba(0,98,51,0.35)',
            background: `linear-gradient(135deg, ${GREEN}, ${GREEN_DARK})`,
            color: '#ffffff',
            boxShadow: '0 4px 20px rgba(0,98,51,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'box-shadow 0.2s, transform 0.2s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = '0 6px 28px rgba(0,98,51,0.5)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,98,51,0.35)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
          aria-label="Back to top"
        >
          <ArrowUp style={{ width: 20, height: 20 }} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
