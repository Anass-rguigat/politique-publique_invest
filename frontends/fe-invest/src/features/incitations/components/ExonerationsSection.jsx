import { motion } from 'framer-motion';
import Heading from './Heading';
import Section from './Section';
import { DARK } from './IncitationsStyles';

export default function ExonerationsSection({ sectionRef, inV }) {
  return (
    <Section id="s4" tint>
      <div ref={sectionRef}>
        <Heading
          kicker="Charte d'investissement"
          title="Le dispositif de soutien spécifique au développement des entreprises marocaines à l'international"
          green=""
          inV={inV}
        />
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.4 }}
          style={{ width: '100%' }}
        >
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14.5, fontWeight: 400, lineHeight: 1.82, color: 'rgba(15,23,42,0.9)', margin: '0 0 16px', textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
            Ce dispositif est conçu pour favoriser le rayonnement économique du Maroc à l'international, notamment en soutenant de manière directe les investissements marocains sur le continent Africain.
          </p>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 14.5, fontWeight: 400, lineHeight: 1.82, color: 'rgba(15,23,42,0.9)', margin: 0, textAlign: 'justify', textWrap: 'pretty', overflowWrap: 'anywhere', hyphens: 'auto' }}>
            L'aide fournie sera soumise à conditions, parmi lesquelles le fait de n'entrainer aucune perte d'emploi sur le territoire national.
          </p>
        </motion.div>
      </div>
    </Section>
  );
}
