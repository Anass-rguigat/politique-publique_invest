import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, ChevronDown, ArrowUpRight,
  LayoutGrid, FileText, Building2, Leaf, Zap, Activity,
  MapPin, Calculator, Scale, Landmark, Coins, FileCheck,
  Map,
} from 'lucide-react';
import { ROUTES } from '../../config/paths';
import { useNavbarSecteursRegions } from '../../api/hooks/useSectorRegionDetail';

const ministerLogo = new URL('../../assets/ministreinvestissement.jpg', import.meta.url).href;

/* Navbar: secteurs and regions from hook (backend API; slugs match /secteurs/:slug and /regions/:slug) */
type NavSectorItem = { icon?: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; title: string; slug: string };
type NavRegionItem = { slug: string; title: string };

/* Partner logos: place files in public/ so they load reliably */
const PARTNER_LOGO_MOROCCO_NOW = '/morocco-now.png';
const PARTNER_LOGO_AMDIE = '/amdie.png';
const PARTNER_LOGO_CRI = '/cri.png';
const PARTNER_LOGO_MICEPP = '/micepp.png';

const GREEN = '#006233';
const GREEN_LIGHT = '#008844';
const GREEN_SOFT = 'rgba(0,98,51,0.12)';
const POLITIQUES_PUBLIQUES_EXTERNAL_URL = import.meta.env.VITE_POLITIQUES_PUBLIQUES_URL || 'http://localhost:5173';

/* ─── Data ─── */
const ECOSYSTEME = [
  { icon: Map, title: 'Infrastructures d’appui à l’investissement', desc: 'Institutions et zones sur la carte', path: ROUTES.CARTE_INTERACTIVE },
  { icon: Landmark, title: 'Financement et fiscalité', desc: 'TVA, IS, IR et produits bancaires', path: ROUTES.FINANCEMENT_FISCALITE },
  { icon: Building2, title: 'Foncier', desc: "Terrains et zones d'activité", path: 'https://www.cri-invest.ma/inform-foncier' },
  { icon: Scale, title: 'Règlementations', desc: 'Cadre réglementaire national', path: ROUTES.REGLEMENTATIONS },
  { icon: Activity, title: 'E-services', desc: 'Services numériques disponibles', path: ROUTES.E_SERVICES },
];
const INCITATIONS = [
  { icon: Coins, title: 'Incitations', desc: 'Aides, primes et dispositifs', path: ROUTES.INCITATIONS },
  { icon: Calculator, title: "Simulateur charte d'invest.", desc: 'Calcul de primes et rapport PDF', path: ROUTES.SIMULATEUR_CHARTE },
  { icon: Calculator, title: 'Simulateur prime TPME', desc: 'Éligibilité et aide estimée', path: ROUTES.SIMULATEUR_TPME },
  { icon: FileCheck, title: 'Accords et conventions', desc: 'Accords bilatéraux et avantages', path: ROUTES.ACCORDS_CONVENTIONS },
];
const PARTNERS = [
  { src: PARTNER_LOGO_MOROCCO_NOW, alt: 'Morocco Now', label: 'Morocco Now', link: 'https://www.morocconow.com', keepColor: false },
  { src: PARTNER_LOGO_AMDIE, alt: 'AMDI', label: 'AMDI', link: 'https://www.amdi.ma', keepColor: false },
  { src: PARTNER_LOGO_CRI, alt: 'CRI', label: 'CRI', link: 'https://www.cri-invest.ma' , keepColor: false},
  { src: PARTNER_LOGO_MICEPP, alt: 'MICEPP', label: 'MICEPP', link: 'https://www.micepp.gov.ma' },
];

type NavLink = {
  id: string;
  label: string;
  type: 'opps' | 'iconDesc' | 'link';
  path?: string;
  items?: { icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; title: string; desc: string; path: string }[];
};

const NAV_LINKS: NavLink[] = [
  { id: 'opps', label: 'Secteurs & Opportunités', type: 'opps' },
  { id: 'ecosysteme', label: 'Écosystème', type: 'iconDesc', items: ECOSYSTEME },
  { id: 'incitations', label: 'SIMULATEURS', type: 'iconDesc', items: INCITATIONS },
  { id: 'politiques', label: 'Politiques publiques', type: 'link', path: POLITIQUES_PUBLIQUES_EXTERNAL_URL },
];

/* ─── Partner Logo ─── */
function PartnerLogo({ p, isDark }: { p: typeof PARTNERS[0]; isDark: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <a href={p.link} target="_blank" rel="noopener noreferrer"
      className="flex items-center justify-center transition-all duration-200 focus:outline-none"
      style={{ height: 18, opacity: 0.42 }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '0.42'; }}
      title={p.alt}
    >
      {failed
        ? <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', color: isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)', fontFamily: 'system-ui,sans-serif', whiteSpace: 'nowrap' }}>{p.label}</span>
        : <img src={p.src} alt={p.alt} onError={() => setFailed(true)} className="h-full w-auto object-contain"
          style={{ maxWidth: p.keepColor ? 70 : 52, filter: p.keepColor ? 'none' : isDark ? 'brightness(0) invert(1)' : 'brightness(0)' }}
        />
      }
    </a>
  );
}

/* ─── Partner ticker item ─── */
function PartnerTickerItem({ p, isDark }: { p: typeof PARTNERS[0]; isDark: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);
  return (
    <a
      href={p.link}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-center shrink-0 focus:outline-none transition-opacity duration-200 hover:opacity-90"
      style={{
        padding: '0 24px',
        borderRight: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(0,0,0,0.06)',
        height: 36,
        minWidth: 72,
      }}
      title={p.alt}
    >
      {imgFailed ? (
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: '0.06em', color: isDark ? 'rgba(0,136,68,0.6)' : 'rgba(0,98,51,0.7)', textTransform: 'uppercase' }}>
          {p.label}
        </span>
      ) : (
        <img
          src={p.src}
          alt=""
          onError={() => setImgFailed(true)}
          style={{
            height: 24,
            width: 'auto',
            maxWidth: 70,
            minHeight: 24,
            objectFit: 'contain',
            filter: p.keepColor ? 'none' : isDark ? 'brightness(0) invert(1)' : 'brightness(0)',
            transition: 'filter 0.25s ease',
          }}
        />
      )}
    </a>
  );
}

/* ─── Dropdown glass panel ─── */
function GlassPanel({ children, wide = false, dark = true }: { children: React.ReactNode; wide?: boolean; dark?: boolean }) {
  return (
    <div
      style={{
        background: dark ? 'rgba(5,11,22,0.97)' : 'rgba(255,255,255,0.98)',
        border: dark ? '1px solid rgba(255,255,255,0.07)' : '1px solid rgba(0,0,0,0.08)',
        borderTop: `2px solid ${GREEN}`,
        boxShadow: dark ? '0 24px 72px rgba(0,0,0,0.6), 0 1px 0 rgba(0,98,51,0.1)' : '0 24px 72px rgba(0,0,0,0.15), 0 1px 0 rgba(0,98,51,0.15)',
        backdropFilter: 'blur(32px)',
        WebkitBackdropFilter: 'blur(32px)',
        borderRadius: '0 0 16px 16px',
        width: wide ? 'clamp(320px, 90vw, 640px)' : 'clamp(280px, 85vw, 300px)',
      }}
    >
      {children}
    </div>
  );
}

/* ─── Dropdown item ─── */
function DropItem({ icon: Icon, title, desc, onClick, isDark = true }: {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; title: string; desc: string; onClick: () => void; isDark?: boolean;
}) {
  const titleColor = isDark ? '#ffffff' : '#0f172a';
  const descColor = isDark ? 'rgba(255,255,255,0.88)' : 'rgba(0,0,0,0.8)';
  const hoverBg = isDark ? 'rgba(0,98,51,0.06)' : 'rgba(0,98,51,0.08)';
  const hoverText = isDark ? '#ffffff' : '#0f172a';
  return (
    <button
      type="button" onClick={onClick}
      className="group w-full flex items-center gap-3 px-4 py-3 text-left focus:outline-none transition-all duration-150 rounded-xl"
      onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = hoverBg; (el.querySelector('.drop-item-title') as HTMLElement)?.style.setProperty('color', hoverText); }}
      onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; (el.querySelector('.drop-item-title') as HTMLElement)?.style.setProperty('color', titleColor); }}
    >
      <span
        className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150 group-hover:border-[rgba(0,98,51,0.35)]"
        style={{ background: GREEN_SOFT, border: '1px solid rgba(0,98,51,0.18)' }}
      >
        <Icon className="w-3.5 h-3.5" style={{ color: GREEN }} />
      </span>
      <div className="min-w-0 flex-1">
        <span className="drop-item-title block text-[13px] font-medium leading-tight transition-colors" style={{ color: titleColor, fontFamily: "'DM Sans',sans-serif" }}>
          {title}
        </span>
        <p className="text-[11px] mt-0.5 truncate" style={{ color: descColor, fontFamily: "'DM Sans',sans-serif" }}>
          {desc}
        </p>
      </div>
      <ArrowUpRight className="w-3 h-3 shrink-0 opacity-0 group-hover:opacity-45 transition-opacity" style={{ color: GREEN } as React.CSSProperties} />
    </button>
  );
}

/* ─── Opps mega dropdown ─── */
function OppsPanel({
  onClose,
  nav,
  dark = true,
  navSecteurs,
  navRegions,
  loading = false,
}: {
  onClose: () => void;
  nav: (p: string) => void;
  dark?: boolean;
  navSecteurs: NavSectorItem[];
  navRegions: NavRegionItem[];
  loading?: boolean;
}) {
  const [sub, setSub] = useState<'s' | 'r' | null>(null);
  const textMuted = dark ? 'rgba(255,255,255,0.6)' : 'rgba(15,23,42,0.65)';
  const textMain = dark ? '#ffffff' : '#0f172a';
  const textDim = dark ? 'rgba(255,255,255,0.88)' : 'rgba(15,23,42,0.8)';
  const rowHoverBg = dark ? 'rgba(0,98,51,0.06)' : 'rgba(0,98,51,0.08)';
  const rowHoverText = dark ? '#ffffff' : '#0f172a';
  const dividerBorder = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const leftItemBg = dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
  const leftItemSelectedBg = 'rgba(0,98,51,0.1)';

  return (
    <GlassPanel wide dark={dark}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-0 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: dividerBorder }}>
        {/* Left col — EXPLORER */}
        <div className="p-4 space-y-1">
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: textMuted, fontWeight: 600, padding: '4px 12px 8px' }}>
            Explorer
          </p>
          <button
            type="button"
            onClick={() => { nav(ROUTES.OPPORTUNITES); onClose(); }}
            className="group w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left focus:outline-none transition-all duration-150"
            style={{
              background: sub === null ? leftItemSelectedBg : 'transparent',
              border: sub === null ? '1px solid rgba(0,98,51,0.2)' : '1px solid transparent',
            }}
            onMouseEnter={e => { if (sub !== null) (e.currentTarget as HTMLElement).style.background = leftItemBg; }}
            onMouseLeave={e => { if (sub !== null) (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
          >
            <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ background: GREEN, color: '#fff' }}>
              <ArrowUpRight className="w-4 h-4" />
            </span>
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, color: textMain }}>
              Opportunités d'investissement
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSub('s')}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl focus:outline-none transition-all duration-150"
            style={{ background: sub === 's' ? leftItemSelectedBg : 'transparent' }}
            onMouseEnter={e => { if (sub !== 's') (e.currentTarget as HTMLElement).style.background = leftItemBg; }}
            onMouseLeave={e => { if (sub !== 's') (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
          >
            <span className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: GREEN_SOFT, border: '1px solid rgba(0,98,51,0.18)' }}>
                <LayoutGrid className="w-3.5 h-3.5" style={{ color: GREEN } as React.CSSProperties} />
              </span>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, color: textMain }}>Secteurs</span>
            </span>
            <motion.span animate={{ rotate: sub === 's' ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="w-4 h-4" style={{ color: textMuted }} />
            </motion.span>
          </button>

          <button
            type="button"
            onClick={() => setSub('r')}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl focus:outline-none transition-all duration-150"
            style={{ background: sub === 'r' ? leftItemSelectedBg : 'transparent' }}
            onMouseEnter={e => { if (sub !== 'r') (e.currentTarget as HTMLElement).style.background = leftItemBg; }}
            onMouseLeave={e => { if (sub !== 'r') (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
          >
            <span className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: GREEN_SOFT, border: '1px solid rgba(0,98,51,0.18)' }}>
                <MapPin className="w-3.5 h-3.5" style={{ color: GREEN } as React.CSSProperties} />
              </span>
              <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 500, color: textMain }}>Régions</span>
            </span>
            <motion.span animate={{ rotate: sub === 'r' ? 180 : 0 }} transition={{ duration: 0.2 }}>
              <ChevronDown className="w-4 h-4" style={{ color: textMuted }} />
            </motion.span>
          </button>

          <div style={{ height: 1, margin: '4px 16px', background: dividerBorder }} />
          <DropItem icon={FileText} title="Simulateur du parcours d’investissement"  onClick={() => { nav(ROUTES.GUIDE_PARCOURS); onClose(); }} isDark={dark} />
        </div>

        {/* Right col — placeholder or Secteurs / Régions list */}
        <div className="p-4">
          <AnimatePresence mode="wait">
            {sub === null ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="h-full flex flex-col items-center justify-center gap-3"
                style={{ minHeight: 'clamp(200px, 40vh, 280px)' }}
              >
                <LayoutGrid className="w-14 h-14" style={{ color: GREEN } as React.CSSProperties} />
                <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, color: textMuted }}>Sélectionnez une catégorie</span>
              </motion.div>
            ) : sub === 's' ? (
              <motion.div key="sec"
                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: textMuted, fontWeight: 600, padding: '4px 4px 8px' }}>Secteurs</p>
                <div className="space-y-0.5 max-h-[280px] overflow-y-auto">
                  {loading ? (
                    <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: textMuted, padding: '12px 4px' }}>Chargement…</p>
                  ) : (
                    navSecteurs.map(s => (
                      <button key={s.slug} type="button" onClick={() => { nav(ROUTES.SECTEUR(s.slug)); onClose(); }}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[13px] focus:outline-none transition-colors group"
                        style={{ color: textDim, fontFamily: "'DM Sans',sans-serif", fontWeight: 500 }}
                        onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = rowHoverBg; el.style.color = rowHoverText; }}
                        onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; el.style.color = textDim; }}
                      >
                        <LayoutGrid className="w-4 h-4 shrink-0" style={{ color: GREEN_SOFT.replace('0.12', '0.7') } as React.CSSProperties} />
                        <span className="truncate">{s.title}</span>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div key="reg"
                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: textMuted, fontWeight: 600, padding: '4px 4px 8px' }}>Régions</p>
                <div className="space-y-0.5 max-h-[280px] overflow-y-auto">
                  {loading ? (
                    <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: textMuted, padding: '12px 4px' }}>Chargement…</p>
                  ) : (
                    navRegions.map(r => (
                      <button key={r.slug} type="button" onClick={() => { nav(ROUTES.REGION(r.slug)); onClose(); }}
                        className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-[12px] focus:outline-none transition-colors"
                        style={{ color: textDim, fontFamily: "'DM Sans',sans-serif", fontWeight: 500 }}
                        onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = rowHoverBg; el.style.color = rowHoverText; }}
                        onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; el.style.color = textDim; }}
                      >
                        <MapPin className="w-3 h-3 shrink-0 opacity-50" style={{ color: GREEN } as React.CSSProperties} />
                        <span className="truncate">{r.title}</span>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </GlassPanel>
  );
}

/* ─────────────────────────────────────────────
   NAVBAR
───────────────────────────────────────────── */
export default function Navbar({ logoUrl }: { logoUrl: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { secteurs: navSecteurs, regions: navRegions, loading: navDataLoading } = useNavbarSecteursRegions();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileAcc, setMobileAcc] = useState<string | null>(null);
  const [mobileSub, setMobileSub] = useState<'s' | 'r' | null>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const tmRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  useEffect(() => {
    const clickOut = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) closeAll(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') closeAll(); };
    document.addEventListener('mousedown', clickOut);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', clickOut); document.removeEventListener('keydown', esc); };
  }, []);

  function closeAll() { setOpenMenu(null); if (tmRef.current) clearTimeout(tmRef.current); }

  function nav(path: string) {
    if (path.startsWith('http://') || path.startsWith('https://')) {
      // Cross-platform: leave invest SPA for Politiques publiques
      if (path === POLITIQUES_PUBLIQUES_EXTERNAL_URL || path.startsWith(POLITIQUES_PUBLIQUES_EXTERNAL_URL)) {
        window.location.assign(path);
        return;
      }
      window.open(path, '_blank', 'noopener,noreferrer');
    } else {
      navigate(path);
    }
    closeAll();
  }

  function pathToSection(p: string): string {
    if (p.startsWith('/regions') || p.startsWith('/secteurs') || p === ROUTES.OPPORTUNITES || p === ROUTES.GUIDE_PARCOURS) return 'opps';
    if ([ROUTES.CARTE_INTERACTIVE, ROUTES.FINANCEMENT_FISCALITE, ROUTES.FONCIER, ROUTES.PROCEDURES_ADMINISTRATIVES, ROUTES.REGLEMENTATIONS, ROUTES.E_SERVICES].includes(p)) return 'ecosysteme';
    if ([ROUTES.INCITATIONS, ROUTES.SIMULATEUR_CHARTE, ROUTES.SIMULATEUR_TPME, ROUTES.ACCORDS_CONVENTIONS].includes(p)) return 'incitations';
    if (p === ROUTES.POLITIQUES_PROGRAMMES) return 'politiques';
    return '';
  }
  const activeSec = location.pathname === ROUTES.HOME ? '' : pathToSection(location.pathname);

  const dark = false;
  const barBg = '#ffffff';
  const barBorderB = '1px solid rgba(0,0,0,0.1)';
  const barShadow = '0 2px 16px rgba(0,0,0,0.08)';
  const tc = '#0f172a';
  const tca = '#0f172a';
  const icon = '#0f172a';
  const div = 'rgba(0,0,0,0.1)';
  const mbg = '#ffffff';
  const mbd = 'rgba(0,0,0,0.1)';

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;0,700&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');

        /* Sovereign-style link: underline from center */
        .nav-link-item { position: relative; }
        .nav-link-item::after {
          content: '';
          position: absolute;
          bottom: 0; left: 16px; right: 16px;
          height: 1px;
          background: ${GREEN_LIGHT};
          transform: scaleX(0);
          transition: transform 0.25s cubic-bezier(0.22,1,0.36,1);
        }
        .nav-link-item:hover::after,
        .nav-link-item.active::after {
          transform: scaleX(1);
        }

        /* Scrollbar for regions list */
        .nav-regions-scroll::-webkit-scrollbar { width: 3px; }
        .nav-regions-scroll::-webkit-scrollbar-thumb { background: rgba(0,98,51,0.25); border-radius: 3px; }

        /* Partner bar: scroll animation */
        @keyframes nav-partner-ticker {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .nav-partner-track {
          display: flex;
          align-items: center;
          gap: 0;
          white-space: nowrap;
          animation: nav-partner-ticker 120s linear infinite;
          width: max-content;
        }
        .nav-partner-wrap:hover .nav-partner-track {
          animation-play-state: paused;
        }

        /* Responsive nav padding */
        @media (max-width: 640px) {
          .nav-container {
            padding: 0 clamp(0.75rem, 4vw, 1.5rem);
          }
        }
        @media (min-width: 641px) {
          .nav-container {
            padding: 0 clamp(1.25rem, 4vw, 3rem);
          }
        }
      `}</style>

      <motion.header
        ref={navRef as React.RefObject<HTMLElement>}
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-50"
        style={{
          background: barBg,
          borderBottom: barBorderB,
          boxShadow: barShadow,
          transition: 'background 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease',
        }}
      >
        {/* ── Partner bar ── */}
        <div
          className="nav-partner-wrap hidden lg:block"
          style={{
            position: 'relative',
            height: 36,
            borderBottom: '1px solid rgba(0,0,0,0.08)',
            background: 'rgba(0,0,0,0.04)',
            overflow: 'hidden',
            cursor: 'default',
          }}
        >
          <div className="nav-partner-track" style={{ willChange: 'transform' }}>
            {(() => {
              const repeated = Array.from({ length: 12 }, () => [...PARTNERS]).flat();
              return [...repeated, ...repeated].map((p, i) => (
                <PartnerTickerItem key={`partner-${i}`} p={p} isDark={dark} />
              ));
            })()}
          </div>
        </div>

        {/* ── Main bar ── */}
        <div className="relative" style={{ borderBottom: `1px solid rgba(0,98,51,0.25)` }}>
          <div
            aria-hidden
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 2,
              background: `linear-gradient(to right, transparent 0%, rgba(0,136,68,0.8) 20%, rgba(0,136,68,0.4) 50%, rgba(0,136,68,0.8) 80%, transparent 100%)`,
              pointerEvents: 'none',
            }}
          />
          <div
            className="flex items-center justify-between nav-container"
            style={{ maxWidth: 1320, margin: '0 auto', height: 'clamp(56px, 8vw, 60px)' }}
          >
            {/* ── Desktop Logo ── */}
            <Link
              to={ROUTES.HOME}
              onClick={closeAll}
              className="hidden lg:flex items-center shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#006233]/40 rounded"
              style={{
                gap: 12,
                paddingRight: 32,
                borderRight: '1px solid rgba(0,0,0,0.08)',
                textDecoration: 'none',
                alignItems: 'center', // This ensures vertical centering
              }}
              aria-label="Accueil"
            >
              <img
                src={ministerLogo}
                alt="Ministère de l'Investissement"
                style={{
                  width: 104,
                  height: 44,
                  objectFit: 'contain',
                  flexShrink: 0,
                  marginTop: -2, // Remove this negative margin
                }}
              />
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center', // This centers the text vertically
                gap: 3,
                // Match the image height
              }}>
                <div
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: 17,
                    fontWeight: 600,
                    letterSpacing: '0.03em',
                    color: '#0f172a',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                    marginTop: 6,
                  }}
                >
                  Invest Morocco
                </div>
                <span
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 10,
                    letterSpacing: '0.12em',
                    color: 'rgba(0,98,51,0.85)',
                    textTransform: 'uppercase',
                    display: 'block',
                    marginTop: 0,
                    lineHeight: 1,
                  }}
                >
                  Official Platform
                </span>
              </div>
            </Link>

            {/* ── Mobile Logo (same design as desktop) ── */}
            <Link
              to={ROUTES.HOME}
              onClick={closeAll}
              className="lg:hidden flex items-center shrink-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#006233]/40 rounded"
              style={{
                gap: 8,
                textDecoration: 'none',
                alignItems: 'center' // Ensure vertical centering
              }}
              aria-label="Accueil"
            >
              <img
                src={ministerLogo}
                alt="Ministère de l'Investissement"
                style={{
                  width: 'clamp(72px, 16vw, 92px)',
                  height: 'clamp(40px, 10vw, 52px)',
                  objectFit: 'contain',
                  flexShrink: 0,
                  marginTop: -2, // Remove this negative margin
                }}
              />
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center', // This centers the text vertically
                gap: 0,
                height: 'clamp(40px, 10vw, 52px)',
                marginTop: 3,
              }}>
                <span
                  style={{
                    fontFamily: "'Cormorant Garamond', serif",
                    fontSize: 'clamp(15px, 3vw, 13px)',
                    fontWeight: 600,
                    letterSpacing: '0.03em',
                    color: '#0f172a',
                    textTransform: 'uppercase',
                    lineHeight: 1.1,
                  }}
                >
                  Invest
                </span>
                <span
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: 'clamp(9px, 1.9vw, 8.5px)',
                    letterSpacing: '0.1em',
                    color: 'rgba(0,98,51,0.85)',
                    textTransform: 'uppercase',
                    lineHeight: 1,
                    marginTop: -1,
                  }}
                >
                  Morocco
                </span>
              </div>
            </Link>

            {/* ── Desktop nav ── */}
            <nav className="hidden lg:flex items-center gap-0 pl-6" aria-label="Navigation principale">
              {NAV_LINKS.map(link => {
                const isOpen = openMenu === link.id;
                const isActive = activeSec === link.id;
                const toggleDropdown = () => {
                  if (isOpen) closeAll();
                  else { setOpenMenu(link.id); }
                };
                if (link.type === 'link' && link.path) {
                  const isExternal = link.path.startsWith('http://') || link.path.startsWith('https://');
                  if (isExternal) {
                    return (
                      <a
                        key={link.id}
                        href={link.path}
                        onClick={closeAll}
                        className={`nav-link-item flex items-center gap-1 px-4 py-2 focus:outline-none transition-colors duration-200 ${isActive ? 'active' : ''}`}
                        style={{
                          fontFamily: "'DM Sans', sans-serif",
                          fontSize: 12.5,
                          fontWeight: 500,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                          color: isActive ? GREEN_LIGHT : tc,
                          textDecoration: 'none',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {link.label}
                      </a>
                    );
                  }
                  return (
                    <Link
                      key={link.id}
                      to={link.path}
                      onClick={closeAll}
                      className={`nav-link-item flex items-center gap-1 px-4 py-2 focus:outline-none transition-colors duration-200 ${isActive ? 'active' : ''}`}
                      style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: 12.5,
                        fontWeight: 500,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        color: isActive ? GREEN_LIGHT : tc,
                        textDecoration: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {link.label}
                    </Link>
                  );
                }
                return (
                  <div key={link.id} className="relative">
                    <button
                      type="button"
                      onClick={toggleDropdown}
                      aria-expanded={isOpen}
                      className={`nav-link-item flex items-center gap-1 px-4 py-2 focus:outline-none transition-colors duration-200 ${isActive ? 'active' : ''}`}
                      style={{
                        fontFamily: "'DM Sans', sans-serif",
                        fontSize: 12.5,
                        fontWeight: 500,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        color: isActive ? GREEN_LIGHT : isOpen ? tca : tc,
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {link.label}
                      <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.22 }}>
                        <ChevronDown className="w-3 h-3 opacity-40" style={{ marginLeft: 2 }} />
                      </motion.span>
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute top-full"
                          style={{ paddingTop: 8, left: link.type === 'opps' ? 'clamp(-200px, -50vw, -60px)' : 'clamp(-200px, -45vw, -60px)' }}
                        >
                          {link.type === 'opps'
                            ? <OppsPanel onClose={closeAll} nav={nav} dark={dark} navSecteurs={navSecteurs} navRegions={navRegions} loading={navDataLoading} />
                            : (
                              <GlassPanel dark={dark}>
                                <div className="p-3">
                                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#0f172a', fontWeight: 600, padding: '4px 12px 8px' }}>
                                    {link.label}
                                  </p>
                                  {(link.items ?? []).map(item => (
                                    <DropItem key={item.title} icon={item.icon} title={item.title} desc={item.desc} onClick={() => { nav(item.path); closeAll(); }} isDark={dark} />
                                  ))}
                                </div>
                              </GlassPanel>
                            )
                          }
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            {/* ── Right: contact ── */}
            <div className="hidden lg:flex items-center gap-2 pl-6" style={{ borderLeft: `1px solid ${div}` }}>
              <motion.button
                type="button"
                onClick={() => nav('https://www.cri-invest.ma/map')}
                className="flex items-center gap-1.5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#006233]/50 rounded-full"
                style={{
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
                }}
                whileHover={{ scale: 1.04, boxShadow: '0 6px 28px rgba(0,98,51,0.45)' }}
                whileTap={{ scale: 0.96 }}
              >
                Nous contacter <ArrowUpRight className="w-3 h-3" />
              </motion.button>
            </div>

            {/* ── Mobile menu button ── */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileOpen(o => !o)}
                className="w-9 h-9 rounded-xl flex items-center justify-center focus:outline-none transition-colors"
                style={{ color: icon }}
                aria-expanded={mobileOpen}
                aria-label="Menu"
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.05)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {mobileOpen
                    ? <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.16 }}><X className="w-5 h-5" /></motion.span>
                    : <motion.span key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.16 }}><Menu className="w-5 h-5" /></motion.span>
                  }
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>

        {/* ── Bottom line ── */}
        <div
          style={{
            height: 1,
            background: `linear-gradient(to right, transparent, ${GREEN} 25%, ${GREEN} 75%, transparent)`,
            opacity: 0.2,
          }}
        />

        {/* ══════════ MOBILE DRAWER ══════════ */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden border-t overflow-auto"
              style={{
                background: mbg,
                borderColor: mbd,
                maxHeight: 'calc(100dvh - 66px)',
                backdropFilter: 'blur(28px)',
                WebkitBackdropFilter: 'blur(28px)',
              }}
            >
              <div style={{ padding: '12px clamp(0.75rem, 4vw, 2rem) 24px', maxWidth: 480, margin: '0 auto' }}>
                {/* Nav items */}
                {NAV_LINKS.map(link => {
                  const isOpen = mobileAcc === link.id;
                  if (link.type === 'link' && link.path) {
                    return (
                      <div key={link.id} className="mb-0.5">
                        <button
                          type="button"
                          onClick={() => { nav(link.path!); setMobileOpen(false); setMobileAcc(null); setMobileSub(null); }}
                          className="flex items-center w-full px-4 py-3 rounded-xl focus:outline-none transition-colors text-sm sm:text-base"
                          style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px, 3vw, 14px)', fontWeight: 500, color: activeSec === link.id ? GREEN : tc }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.03)'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                        >
                          {link.label}
                        </button>
                      </div>
                    );
                  }
                  return (
                    <div key={link.id} className="mb-0.5">
                      <button
                        type="button"
                        onClick={() => { setMobileAcc(isOpen ? null : link.id); setMobileSub(null); }}
                        className="flex items-center justify-between w-full px-4 py-3 rounded-xl focus:outline-none transition-colors text-sm sm:text-base"
                        style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px, 3vw, 14px)', fontWeight: 500, color: activeSec === link.id ? GREEN : tc }}
                        onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.03)'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                      >
                        {link.label}
                        <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                          <ChevronDown className="w-4 h-4 opacity-35" />
                        </motion.span>
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="pl-2 pr-1 pb-2 space-y-0.5">
                              {link.type === 'opps' ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => { nav(ROUTES.OPPORTUNITES); setMobileOpen(false); }}
                                    className="flex items-center gap-3 w-full px-3 py-3 rounded-xl text-left text-[13px] mb-1 transition-colors focus:outline-none"
                                    style={{ background: 'rgba(0,98,51,0.08)', border: '1px solid rgba(0,98,51,0.18)', color: tca, fontFamily: "'DM Sans',sans-serif", fontWeight: 600 }}
                                  >
                                    <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: GREEN, color: '#ffffff' }}>
                                      <ArrowUpRight className="w-3.5 h-3.5" />
                                    </span>
                                    Opportunités d'investissement
                                  </button>
                                  {(['s', 'r'] as const).map(key => {
                                    const isS = key === 's';
                                    const Ic = isS ? LayoutGrid : MapPin;
                                    return (
                                      <div key={key}>
                                        <button
                                          type="button"
                                          onClick={() => setMobileSub(mobileSub === key ? null : key)}
                                          className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-[13px] font-medium focus:outline-none transition-colors"
                                          style={{ color: 'rgba(0,0,0,0.65)', fontFamily: "'DM Sans',sans-serif" }}
                                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.04)'; }}
                                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                                        >
                                          <span className="flex items-center gap-2.5">
                                            <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: GREEN_SOFT, border: '1px solid rgba(0,98,51,0.2)' }}>
                                              <Ic className="w-3.5 h-3.5" style={{ color: GREEN } as React.CSSProperties} />
                                            </span>
                                            {isS ? 'Secteurs' : 'Régions'}
                                          </span>
                                          <motion.span animate={{ rotate: mobileSub === key ? 180 : 0 }} transition={{ duration: 0.18 }}>
                                            <ChevronDown className="w-4 h-4 opacity-30" />
                                          </motion.span>
                                        </button>
                                        <AnimatePresence initial={false}>
                                          {mobileSub === key && (
                                            <motion.div
                                              initial={{ height: 0, opacity: 0 }}
                                              animate={{ height: 'auto', opacity: 1 }}
                                              exit={{ height: 0, opacity: 0 }}
                                              transition={{ duration: 0.18 }}
                                              className="overflow-hidden"
                                            >
                                              <div className={`pl-4 py-1 space-y-0.5 ${isS ? 'nav-regions-scroll max-h-[220px] overflow-y-auto' : 'nav-regions-scroll max-h-[180px] overflow-y-auto'}`}>
                                                {navDataLoading ? (
                                                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, color: '#94a3b8', padding: '8px 4px' }}>Chargement…</p>
                                                ) : (
                                                  (isS ? navSecteurs : navRegions).map((item: NavSectorItem | NavRegionItem) => {
                                                    const Ico = isS ? LayoutGrid : MapPin;
                                                    return (
                                                      <button
                                                        key={item.slug}
                                                        type="button"
                                                        onClick={() => { nav(isS ? ROUTES.SECTEUR(item.slug) : ROUTES.REGION(item.slug)); setMobileOpen(false); setMobileAcc(null); setMobileSub(null); }}
                                                        className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-[12.5px] focus:outline-none transition-colors"
                                                        style={{ color: tc, fontFamily: "'DM Sans',sans-serif", fontWeight: 500 }}
                                                        onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'rgba(0,98,51,0.06)'; el.style.color = tca; }}
                                                        onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.background = 'transparent'; el.style.color = tc; }}
                                                      >
                                                        <Ico className="w-3.5 h-3.5 shrink-0 opacity-55" style={{ color: GREEN } as React.CSSProperties} />
                                                        <span className="truncate">{item.title}</span>
                                                      </button>
                                                    );
                                                  })
                                                )}
                                              </div>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                    );
                                  })}
                                  <div style={{ height: 1, margin: '6px 12px', background: mbd }} />
                                  <button
                                    type="button"
                                    onClick={() => { nav(ROUTES.GUIDE_PARCOURS); setMobileOpen(false); setMobileAcc(null); }}
                                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[13px] focus:outline-none transition-colors"
                                    style={{ color: 'rgba(0,0,0,0.65)', fontFamily: "'DM Sans',sans-serif" }}
                                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.04)'; }}
                                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                                  >
                                    <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: GREEN_SOFT, border: '1px solid rgba(0,98,51,0.2)' }}>
                                      <FileText className="w-3.5 h-3.5" style={{ color: GREEN } as React.CSSProperties} />
                                    </span>
                                    <span className="font-medium" style={{ color: tca }}>Guide parcours d'investissement</span>
                                  </button>
                                </>
                              ) : (
                                (link.items ?? []).map(item => (
                                  <button
                                    key={item.title}
                                    type="button"
                                    onClick={() => { nav(item.path); setMobileOpen(false); setMobileAcc(null); }}
                                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-[13px] focus:outline-none transition-colors"
                                    style={{ color: 'rgba(0,0,0,0.65)', fontFamily: "'DM Sans',sans-serif" }}
                                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(0,0,0,0.03)'; }}
                                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
                                  >
                                    <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ background: GREEN_SOFT, border: '1px solid rgba(0,98,51,0.2)' }}>
                                      <item.icon className="w-3.5 h-3.5" style={{ color: GREEN }} />
                                    </span>
                                    <div className="min-w-0">
                                      <span className="block font-semibold" style={{ color: '#0f172a' }}>{item.title}</span>
                                      <span className="text-[11px]" style={{ color: tc }}>{item.desc}</span>
                                    </div>
                                  </button>
                                ))
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}

                {/* Mobile CTA */}
                <div className="mt-3 pt-3" style={{ borderTop: `1px solid ${mbd}` }}>
                  <motion.button
                    type="button"
                    onClick={() => { nav('https://www.cri-invest.ma/map'); setMobileOpen(false); }}
                    className="w-full py-3.5 rounded-full text-sm sm:text-base font-bold flex items-center justify-center gap-2 focus:outline-none"
                    style={{
                      background: `linear-gradient(135deg, ${GREEN} 0%, #004d20 100%)`,
                      color: '#ffffff',
                      fontFamily: "'DM Sans',sans-serif",
                      fontSize: 'clamp(13px, 3vw, 14px)',
                      boxShadow: '0 4px 20px rgba(0,98,51,0.3)',
                    }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Nous contacter <ArrowUpRight className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}