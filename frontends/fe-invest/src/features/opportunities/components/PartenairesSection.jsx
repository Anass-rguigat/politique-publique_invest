import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { GREEN, DARK, DARK_08 } from '../constants';

/** Static organismes — same logos as navbar partner bar (not CMS / financement). */
const ORGANISMES = [
  { id: 'morocco-now', name: 'Morocco Now', logo: '/morocco-now.png', link: 'https://www.morocconow.com' },
  { id: 'amdie', name: 'AMDI', logo: '/amdie.png', link: 'https://www.amdi.ma' },
  { id: 'cri', name: 'CRI', logo: '/cri.png', link: 'https://www.cri-invest.ma' },
  { id: 'micepp', name: 'MICEPP', logo: '/micepp.png', link: 'https://www.micepp.gov.ma' },
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

.logo-card {
  border-radius: 20px;
  background: #ffffff;
  border: 1px solid ${DARK_08};
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
  min-height: clamp(120px, 20vw, 140px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(16px, 2vw, 24px);
  transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  width: 100%;
  text-decoration: none;
  color: inherit;
}

.logo-card:hover {
  box-shadow: 0 8px 32px rgba(0, 98, 51, 0.15);
  border-color: rgba(0, 98, 51, 0.3);
  transform: translateY(-4px);
}

.logo-card img {
  max-height: clamp(40px, 8vw, 60px);
  max-width: clamp(120px, 20vw, 180px);
  object-fit: contain;
  display: block;
}

.logo-abbr {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(16px, 3vw, 22px);
  font-weight: 700;
  letter-spacing: -0.02em;
}

.logo-grid-wrapper {
  overflow-x: auto;
  overflow-y: hidden;
  padding: 4px 0 12px;
  margin: 0 clamp(-1.25rem, -5vw, -0.5rem);
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;
  scrollbar-width: thin;
  scrollbar-color: ${GREEN} transparent;
}

.logo-grid {
  display: flex;
  flex-wrap: nowrap;
  gap: clamp(12px, 2vw, 24px);
  align-items: stretch;
  padding: 0 clamp(1.25rem, 5vw, 3.5rem);
  min-width: min-content;
}

.logo-item {
  flex: 0 0 auto;
  min-width: clamp(140px, 28vw, 200px);
  max-width: 220px;
  width: auto;
}

@media (min-width: 1024px) {
  .logo-grid-wrapper {
    overflow-x: visible;
    overflow-y: visible;
    padding-bottom: 0;
    margin: 0;
  }

  .logo-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    flex-wrap: wrap;
    gap: 24px;
    padding: 0;
  }

  .logo-item {
    flex: none;
    min-width: 0;
    max-width: none;
  }
}

@media (min-width: 640px) and (max-width: 1023px) {
  .logo-item {
    min-width: clamp(160px, 25vw, 180px);
  }
}

.partner-section {
  background: #ffffff;
  position: relative;
  overflow: hidden;
  padding: clamp(3rem, 7vw, 6.5rem) 0;
  border-top: 1px solid ${DARK_08};
}

.partner-content {
  position: relative;
  z-index: 1;
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 clamp(1.25rem, 5vw, 3.5rem);
}

.partner-title {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(1.3rem, 3vw, 2.25rem);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.02em;
  color: ${DARK};
  margin: 0;
}

.partner-title-accent {
  color: ${GREEN};
  position: relative;
  display: inline-block;
}

.partner-divider {
  height: 2px;
  width: 48px;
  margin: 16px auto 0;
  background: linear-gradient(to right, ${GREEN}, transparent);
  border-radius: 2px;
}

.logo-grid-wrapper::-webkit-scrollbar {
  height: 4px;
}

.logo-grid-wrapper::-webkit-scrollbar-track {
  background: transparent;
}

.logo-grid-wrapper::-webkit-scrollbar-thumb {
  background: ${GREEN}40;
  border-radius: 4px;
}

@media (max-width: 640px) {
  .partner-title {
    text-align: center;
  }

  .partner-divider {
    margin: 14px auto 0;
  }
}
`;

function LogoCard({ partner, index, inView }) {
  const [imgFailed, setImgFailed] = useState(false);
  const Tag = partner.link ? motion.a : motion.div;
  const linkProps = partner.link
    ? { href: partner.link, target: '_blank', rel: 'noopener noreferrer' }
    : {};

  return (
    <Tag
      className="logo-card"
      {...linkProps}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4 }}
    >
      {!imgFailed ? (
        <img
          src={partner.logo}
          alt={partner.name}
          onError={() => setImgFailed(true)}
          loading="lazy"
        />
      ) : (
        <div className="logo-abbr" style={{ color: GREEN }}>
          {partner.name.substring(0, 3).toUpperCase()}
        </div>
      )}
    </Tag>
  );
}

export function PartenairesSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <>
      <style>{CSS}</style>
      <section ref={ref} className="partner-section">
        <div className="partner-content">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            style={{
              textAlign: 'center',
              marginBottom: 'clamp(2rem, 4vw, 3.5rem)',
            }}
          >
            <h2 className="partner-title">
              Les organismes qui{' '}
              <span className="partner-title-accent">portent vos projets</span>
            </h2>
            <div className="partner-divider" />
          </motion.div>

          <div className="logo-grid-wrapper">
            <div className="logo-grid">
              {ORGANISMES.map((partner, i) => (
                <div key={partner.id} className="logo-item">
                  <LogoCard partner={partner} index={i} inView={inView} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
