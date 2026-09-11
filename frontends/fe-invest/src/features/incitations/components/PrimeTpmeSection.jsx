import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import Heading from './Heading';
import Section from './Section';
import { DARK, G } from './IncitationsStyles';

const CRITERES_ELIGIBILITE = [
  'Contribuer de manière effective à assurer la sécurité hydrique, énergétique, alimentaire ou sanitaire du Maroc.',
  'Avoir un impact significatif sur le nombre d\'emplois directs ou indirects à créer.',
  'Avoir un impact considérable sur le rayonnement économique et le positionnement stratégique du Maroc à l\'échelle régionale, continentale ou internationale.',
  'Avoir des effets d\'entraînement sur le développement d\'écosystèmes sectoriels ou d\'activités sectorielles.',
  'Contribuer de manière significative au développement et à l\'appropriation des technologies d\'avant-garde.',
];

const SOUMISSION_OPTIONS = [
  'Soit de sa propre initiative ;',
  'Soit sur demande motivée de l\'autorité ou des autorités gouvernementales concernées, du M. le Wali de la région ou du président du Conseil de la région.',
];

export default function PrimeTpmeSection({ sectionRef, inV }) {
  const [openId, setOpenId] = useState(null);

  return (
    <Section id="s3" tint>
      <div ref={sectionRef}>
        <Heading
          kicker="Charte d'investissement"
          title="Le dispositif de soutien spécifique dédié aux projets stratégiques"
          green=""
          inV={inV}
        />

        {/* Dropdown 1: Critère d'éligibilité */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4 }}
          className={`ip-primes-acc${openId === 'elig' ? ' open' : ''}`}
          style={{ marginTop: 24, marginBottom: 12 }}
        >
          <button
            type="button"
            className="ip-primes-acc-btn"
            onClick={() => setOpenId(openId === 'elig' ? null : 'elig')}
            aria-expanded={openId === 'elig'}
          >
            <span className="ip-primes-acc-num">1</span>
            <span style={{ flex: 1, fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(15px,1.2vw,16px)', fontWeight: 600, color: DARK, lineHeight: 1.3, textAlign: 'left' }}>
              Critère d'éligibilité
            </span>
            <motion.span animate={{ rotate: openId === 'elig' ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={20} style={{ color: G, flexShrink: 0 }} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openId === 'elig' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ padding: '0 24px 28px', borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.8, color: 'rgba(15,23,42,0.9)', margin: '24px 0 16px', width: '100%', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
                    La Commission nationale peut attribuer le caractère stratégique à tout projet d'investissement dont le montant total est égal ou supérieur à deux milliards (2.000.000.000,00) de dirhams, lorsqu'il remplit au moins l'un des critères suivants :
                  </p>
                  <ul style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.8, color: DARK, margin: '0 0 20px', paddingLeft: 22, listStyle: 'disc' }}>
                    {CRITERES_ELIGIBILITE.map((item, i) => (
                      <li key={i} style={{ marginBottom: 8 }}>{item}</li>
                    ))}
                  </ul>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600, color: DARK, margin: '0 0 8px' }}>
                    Où
                  </p>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.8, color: 'rgba(15,23,42,0.9)', margin: '0 0 12px', width: '100%', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
                    La Commission nationale attribue le caractère stratégique aux projets d'investissement qui lui sont soumis :
                  </p>
                  <ul style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.8, color: DARK, margin: 0, paddingLeft: 22, listStyle: 'disc' }}>
                    {SOUMISSION_OPTIONS.map((item, i) => (
                      <li key={i} style={{ marginBottom: 6 }}>{item}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Dropdown 2: Primes accordées pour les projets stratégiques */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className={`ip-primes-acc${openId === 'primes' ? ' open' : ''}`}
        >
          <button
            type="button"
            className="ip-primes-acc-btn"
            onClick={() => setOpenId(openId === 'primes' ? null : 'primes')}
            aria-expanded={openId === 'primes'}
          >
            <span className="ip-primes-acc-num">2</span>
            <span style={{ flex: 1, fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(15px,1.2vw,16px)', fontWeight: 600, color: DARK, lineHeight: 1.3, textAlign: 'left' }}>
              Primes accordées pour les projets stratégiques
            </span>
            <motion.span animate={{ rotate: openId === 'primes' ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={20} style={{ color: G, flexShrink: 0 }} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openId === 'primes' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ padding: '0 24px 28px', borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.8, color: 'rgba(15,23,42,0.9)', margin: '24px 0 0', width: '100%', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
                    Le dispositif dédié aux projets stratégiques prévoit des mesures d'appui spécifiques et sur mesure, au plus près des besoins des investisseurs.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </Section>
  );
}
