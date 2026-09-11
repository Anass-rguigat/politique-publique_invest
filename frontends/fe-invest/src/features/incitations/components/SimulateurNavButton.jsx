import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const GREEN = '#006233';

const MotionLink = motion(Link);

/**
 * Même traitement visuel que « Nous contacter » dans la Navbar (dégradé vert, pilule, icône).
 */
export default function SimulateurNavButton({ to, children }) {
  return (
    <MotionLink
      to={to}
      className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#006233]/40 rounded-full"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: `linear-gradient(135deg, ${GREEN} 0%, #004d20 100%)`,
        color: '#ffffff',
        fontSize: 12.5,
        fontWeight: 700,
        fontFamily: "'DM Sans',sans-serif",
        padding: '7px 18px',
        borderRadius: 100,
        letterSpacing: '0.01em',
        whiteSpace: 'nowrap',
        boxShadow: '0 4px 20px rgba(0,98,51,0.3)',
        textDecoration: 'none',
      }}
      whileHover={{ scale: 1.04, boxShadow: '0 6px 28px rgba(0,98,51,0.45)' }}
      whileTap={{ scale: 0.96 }}
    >
      {children}
      <ArrowUpRight className="w-3 h-3 shrink-0" aria-hidden />
    </MotionLink>
  );
}
