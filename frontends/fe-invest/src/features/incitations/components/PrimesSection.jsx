import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, BarChart3, Percent, Cog, Globe, Puzzle } from 'lucide-react';
import Heading from './Heading';
import Section from './Section';
import SimulateurNavButton from './SimulateurNavButton';
import { DARK, G } from './IncitationsStyles';
import PrimeTerritoriale from './PrimeTerritoriale';
import { ROUTES } from '../../../config/paths';

const PRIMES_COMMUNES = [
  {
    icon: BarChart3,
    label: "Ratio d'emplois stables*",
    items: [
      { condition: '> 1 et ≤ 1.5', bonus: "5% du montant d'investissement principal" },
      { condition: '> 1.5 et ≤ 3', bonus: "7% du montant d'investissement principal" },
      { condition: '> 3', bonus: "10% du montant d'investissement principal" },
    ],
  },
  { icon: Percent, label: 'Ratio genre égal ou supérieur à 30%**', bonus: "3% du montant d'investissement principal" },
  { icon: Cog, label: 'Métier d\'avenir ou montée en gamme des activités', bonus: "3% du montant d'investissement principal" },
  { icon: Globe, label: "Projet d'investissement durable", bonus: "3% du montant d'investissement principal" },
  { icon: Puzzle, label: "Projet d'intégration locale", bonus: "3% du montant d'investissement principal" },
];

const FOOTNOTES = [
  "*Ratio d'emplois stables: Le nombre d'emplois stables créés divisé par le montant d'investissement total en millions de dirhams.",
  "**Ratio genre: La masse salariale réservée aux femmes divisée par la masse salariale totale.",
  "Montant d'investissement total: Le coût total, hors taxes, de toute opération de création ou d'extension d'activité, y compris les frais d'études, de recherche et développement, de transfert de technologie et de mise au point des procédés, le prix du foncier privé, le prix du foncier public, le coût d'acquisition, de location ou de location avec option d'achat des bâtiments, le coût des infrastructures internes et externes, le génie civil, le coût des travaux d'aménagement, les biens d'équipement, le matériel et outillage et, le cas échéant, toute opération d'acquisition ou de renouvellement de biens d'équipement nécessaire à la réalisation du projet d'investissement.",
  "Montant d'investissement primable: Le montant d'investissement sur la base duquel les primes à l'investissement sont calculées.",
];

const PRIME_SECTORIELLE_SECTEURS = [
  'Tourisme et loisirs',
  'Industrie (agro-industrie, apiculture, pharmaceutique)',
  'Numérique',
  'Transport',
  'Outsourcing',
  'Logistique',
  'Industrie culturelle',
  'Energies renouvelables',
  'Transformation et la valorisation des déchets',
];

export default function PrimesSection({ sectionRef, inV }) {
  const [openId, setOpenId] = useState(null);

  return (
    <Section id="s2" tint>
      <div ref={sectionRef}>
        <Heading
          kicker="Charte d'investissement"
          title="Le dispositif de soutien principal à l'investissement"
          green=""
          inV={inV}
        />
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4 }}
          style={{
            fontFamily: "'DM Sans',sans-serif",
            fontSize: 'clamp(13.5px,1.5vw,14.5px)',
            fontWeight: 400,
            lineHeight: 1.82,
            color: 'rgba(15,23,42,0.9)',
            margin: 0,
            width: '100%',
            textAlign: 'justify',
            textWrap: 'pretty',
            overflowWrap: 'anywhere',
            hyphens: 'auto',
          }}
        >
          La nouvelle charte de l'investissement établit un système de soutien complet à travers quatre dispositifs basés sur des critères favorisant le développement durable, l'inclusivité, l'équilibre régional, la création d'emplois stables et le soutien aux secteurs prioritaires. Le dispositif principal vise à soutenir les projets d'investissement répondant à des critères définis, à réduire les disparités entre les provinces et les préfectures du Royaume en matière d'attraction des investissements et à développer l'investissement dans les secteurs prioritaires. Avec 5 primes communes, 1 prime territoriale et 1 prime sectorielle, soit des primes allant jusqu'à 30% du montant d'investissement.
        </motion.p>

        {/* ── Dropdown 1 : Critère d'éligibilité ── */}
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
            <span style={{ flex: 1, fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(14px,1.2vw,16px)', fontWeight: 600, color: DARK, lineHeight: 1.3, textAlign: 'left' }}>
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
                <div style={{ padding: 'clamp(0px,2vw,0px) clamp(14px,3vw,24px) 28px', borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.8, color: 'rgba(15,23,42,0.9)', margin: '24px 0 20px', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
                    Pour bénéficier du dispositif de soutien principal, le projet d'investissement doit répondre à l'un des critères suivants :
                  </p>
                  {/* Stat row — wraps on mobile via class */}
                  <div className="ip-primes-stat-row">
                    <div className="ip-primes-stat">
                      <span className="ip-primes-stat-val">50 MDH</span>
                      <span className="ip-primes-stat-lbl">Investissement supérieur à</span>
                    </div>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, color: G, letterSpacing: '.06em', whiteSpace: 'nowrap', flexShrink: 0 }}>Et</span>
                    <div className="ip-primes-stat">
                      <span className="ip-primes-stat-val">50</span>
                      <span className="ip-primes-stat-lbl">Emplois stables créés (min.)</span>
                    </div>
                    <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 700, color: DARK, letterSpacing: '.06em', whiteSpace: 'nowrap', flexShrink: 0 }}>Ou</span>
                    <div className="ip-primes-stat">
                      <span className="ip-primes-stat-val">150</span>
                      <span className="ip-primes-stat-lbl">Emplois stables créés (min.)</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Dropdown 2 : Primes communes ── */}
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
            <span style={{ flex: 1, fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(14px,1.2vw,16px)', fontWeight: 600, color: DARK, lineHeight: 1.3, textAlign: 'left' }}>
              Primes communes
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
                <div style={{ padding: `0 clamp(14px,3vw,24px) 28px`, borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.8, color: 'rgba(15,23,42,0.9)', margin: '24px 0 22px', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
                    5 primes communes sont accordées aux projets d'investissement dans le cadre du dispositif de soutien principal, qui sont comme suit :
                  </p>

                  {/* Primes grid : 2 cols desktop → 1 col mobile */}
                  <div className="ip-primes-grid">
                    {PRIMES_COMMUNES.map((prime, i) => {
                      const Icon = prime.icon;
                      return (
                        <div key={i} className="ip-primes-prime-row" style={{ alignItems: 'flex-start' }}>
                          {/* Icon badge — shrinks to 34px on mobile via CSS */}
                          <div className="ip-primes-prime-icon" style={{ flexShrink: 0 }}>
                            <Icon size={18} style={{ color: G }} />
                          </div>
                          {/* Content — must not overflow */}
                          <div style={{ flex: 1, minWidth: 0, overflow: 'hidden' }}>
                            <p style={{
                              fontFamily: "'DM Sans',sans-serif",
                              fontSize: 'clamp(13px,1.3vw,14px)',
                              fontWeight: 600,
                              color: DARK,
                              margin: '0 0 8px',
                              lineHeight: 1.35,
                              wordBreak: 'break-word',
                            }}>
                              {prime.label}
                            </p>
                            {prime.items ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                                {prime.items.map((sub, j) => (
                                  /* Each sub-item stacks vertically on narrow containers */
                                  <div key={j} style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 2,
                                  }}>
                                    <span style={{
                                      fontFamily: "'DM Sans',sans-serif",
                                      fontSize: 11,
                                      fontWeight: 700,
                                      color: G,
                                      letterSpacing: '.02em',
                                    }}>
                                      {sub.condition}
                                    </span>
                                    <span style={{
                                      fontFamily: "'DM Sans',sans-serif",
                                      fontSize: 12.5,
                                      fontWeight: 400,
                                      color: DARK,
                                      lineHeight: 1.5,
                                    }}>
                                      {sub.bonus}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p style={{
                                fontFamily: "'DM Sans',sans-serif",
                                fontSize: 'clamp(12px,1.2vw,13px)',
                                fontWeight: 400,
                                color: 'rgba(15,23,42,0.9)',
                                margin: 0,
                                lineHeight: 1.55,
                                wordBreak: 'break-word',
                                textAlign: 'justify',
                                textWrap: 'pretty',
                                overflowWrap: 'anywhere',
                                hyphens: 'auto',
                              }}>
                                {prime.bonus}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                    {FOOTNOTES.map((text, i) => (
                      <p key={i} className="ip-primes-footnote" style={{ marginBottom: i < FOOTNOTES.length - 1 ? 12 : 0 }}>
                        {text}
                      </p>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Dropdown 3 : Prime territoriale ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className={`ip-primes-acc${openId === 'territoriale' ? ' open' : ''}`}
          style={{ marginTop: 16 }}
        >
          <button
            type="button"
            className="ip-primes-acc-btn"
            onClick={() => setOpenId(openId === 'territoriale' ? null : 'territoriale')}
            aria-expanded={openId === 'territoriale'}
          >
            <span className="ip-primes-acc-num">3</span>
            <span style={{ flex: 1, fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(14px,1.2vw,16px)', fontWeight: 600, color: DARK, lineHeight: 1.3, textAlign: 'left' }}>
              Prime territoriale
            </span>
            <motion.span animate={{ rotate: openId === 'territoriale' ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={20} style={{ color: G, flexShrink: 0 }} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openId === 'territoriale' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <PrimeTerritoriale />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Dropdown 4 : Prime sectorielle ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4, delay: 0.12 }}
          className={`ip-primes-acc${openId === 'sectorielle' ? ' open' : ''}`}
          style={{ marginTop: 12 }}
        >
          <button
            type="button"
            className="ip-primes-acc-btn"
            onClick={() => setOpenId(openId === 'sectorielle' ? null : 'sectorielle')}
            aria-expanded={openId === 'sectorielle'}
          >
            <span className="ip-primes-acc-num">4</span>
            <span style={{ flex: 1, fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(14px,1.2vw,16px)', fontWeight: 600, color: DARK, lineHeight: 1.3, textAlign: 'left' }}>
              Prime sectorielle
            </span>
            <motion.span animate={{ rotate: openId === 'sectorielle' ? 180 : 0 }} transition={{ duration: 0.25 }}>
              <ChevronDown size={20} style={{ color: G, flexShrink: 0 }} />
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {openId === 'sectorielle' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{ padding: `0 clamp(14px,3vw,24px) 28px`, borderTop: '1px solid rgba(15,23,42,0.06)' }}>
                  <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.8, color: 'rgba(15,23,42,0.9)', margin: '24px 0 20px', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
                    Une prime de 5% est dédiée aux projets d'investissement éligibles opérant dans des secteurs prioritaires suivants :
                  </p>
                  <ul style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 400, lineHeight: 1.85, color: DARK, margin: 0, paddingLeft: 22, listStyle: 'disc' }}>
                    {PRIME_SECTORIELLE_SECTEURS.map((secteur, i) => (
                      <li key={i} style={{ marginBottom: 8 }}>{secteur}</li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* N.B. */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.35 }}
          style={{
            marginTop: 24,
            padding: 'clamp(16px,3vw,20px) clamp(14px,3vw,24px)',
            background: '#fff',
            border: '1px solid rgba(15,23,42,0.1)',
            borderRadius: 10,
            boxShadow: '0 1px 3px rgba(15,23,42,0.04)',
          }}
        >
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 700, color: DARK, margin: '0 0 12px', letterSpacing: '0.02em' }}>
            N.B :
          </p>
          <ol style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(13px,1.4vw,14px)', fontWeight: 400, lineHeight: 1.75, color: 'rgba(15,23,42,0.9)', margin: 0, paddingLeft: 20, listStyle: 'decimal' }}>
            <li style={{ marginBottom: 10 }}>
              Les primes communes, territoriale et sectorielle sont cumulables à hauteur de 30% du montant primable.
            </li>
            <li>
              Le cumul des primes à l'investissement accordées aux projets d'investissement réalisés dans le domaine de la production d'énergie à partir des énergies éolienne, solaire ou hydraulique est plafonné à trente millions (30.000.000,00) de dirhams.
            </li>
          </ol>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-20px' }}
          transition={{ duration: 0.35 }}
          style={{ marginTop: 28, display: 'flex', justifyContent: 'flex-end' }}
        >
          <SimulateurNavButton to={ROUTES.SIMULATEUR_CHARTE}>
            Simulateur Charte d&apos;investissement
          </SimulateurNavButton>
        </motion.div>
      </div>
    </Section>
  );
}