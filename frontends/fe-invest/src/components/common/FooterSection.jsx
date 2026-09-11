import { Link } from 'react-router-dom';
import { ROUTES } from '../../config/paths';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,400&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

.ft * { box-sizing: border-box; }

.ft {
  background: #04100a;
  position: relative;
  overflow: hidden;
  font-family: 'DM Sans', sans-serif;
}

.ft-noise {
  position: absolute; inset: 0; pointer-events: none; z-index: 0; opacity: .04;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 128px;
}

.ft-glow-b {
  position: absolute; bottom: -120px; left: 50%; transform: translateX(-50%);
  width: 800px; height: 500px; border-radius: 50%;
  background: radial-gradient(circle, rgba(0,98,51,0.14) 0%, transparent 60%);
  pointer-events: none; z-index: 0;
}
.ft-glow-tr {
  position: absolute; top: -80px; right: -80px;
  width: 360px; height: 360px; border-radius: 50%;
  background: radial-gradient(circle, rgba(0,98,51,0.08) 0%, transparent 70%);
  pointer-events: none; z-index: 0;
}

.ft-topline {
  position: absolute; top: 0; left: 0; right: 0; height: 1px;
  background: linear-gradient(to right, transparent 0%, rgba(0,160,80,0.5) 30%, rgba(52,211,153,0.6) 50%, rgba(0,160,80,0.5) 70%, transparent 100%);
  pointer-events: none; z-index: 2;
}

.ft-inner {
  position: relative; z-index: 1;
  max-width: 1360px; margin: 0 auto;
  padding: clamp(3.5rem,6vw,5.5rem) clamp(1.25rem,5vw,3.5rem) 0;
}

.ft-divider {
  height: 1px;
  background: linear-gradient(to right, transparent, rgba(255,255,255,0.07) 20%, rgba(255,255,255,0.07) 80%, transparent);
  margin: clamp(2.5rem,4vw,4rem) 0 0;
}

/* 4 columns: brand | navigation | simulateurs | contact */
.ft-grid {
  display: grid;
  grid-template-columns: 1.8fr 1fr 1fr 1fr;
  gap: clamp(2rem,3.5vw,4.5rem);
}
@media (max-width: 960px) {
  .ft-grid { grid-template-columns: 1fr 1fr; }
  .ft-brand { grid-column: 1 / -1; }
}
@media (max-width: 540px) {
  .ft-grid { grid-template-columns: 1fr; }
  .ft-brand { grid-column: auto; }
}

.ft-brand-name {
  font-family: 'Cormorant Garamond', serif;
  font-weight: 600; font-size: clamp(1.5rem, 2.5vw, 1.9rem);
  letter-spacing: 0.06em; color: #ffffff;
  text-transform: uppercase; line-height: 1; display: block;
}
.ft-brand-sub {
  font-size: 10px; font-weight: 500;
  letter-spacing: 0.25em; text-transform: uppercase;
  color: rgba(255,255,255,0.45); margin-top: 5px; display: block;
}
.ft-brand-desc {
  font-size: 13px; line-height: 1.8;
  color: rgba(255,255,255,0.32);
  margin: 18px 0 0; max-width: 340px;
}

.ft-col-title {
  font-size: 9px; font-weight: 700;
  letter-spacing: 0.32em; text-transform: uppercase;
  color: rgba(255,255,255,0.55);
  margin: 0 0 6px;
}
.ft-col-rule {
  height: 1px; width: 28px;
  background: linear-gradient(to right, rgba(0,160,80,0.5), transparent);
  margin-bottom: 16px;
}

.ft-links { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 9px; }
.ft-link {
  font-size: 13px; font-weight: 400;
  color: rgba(255,255,255,0.38);
  text-decoration: none;
  transition: color 0.2s, padding-left 0.2s;
  display: block;
}
.ft-link:hover { color: #34d399; padding-left: 4px; }

.ft-contact-label {
  font-size: 9px; font-weight: 700; letter-spacing: 0.22em;
  text-transform: uppercase; color: rgba(255,255,255,0.28);
  display: block; margin-bottom: 3px;
}
.ft-contact-val {
  font-size: 12.5px; color: rgba(255,255,255,0.50); line-height: 1.4;
  display: block; margin-bottom: 14px;
}

.ft-bottom {
  padding: clamp(14px,2vw,20px) clamp(1.25rem,5vw,3.5rem);
  display: flex; align-items: center; justify-content: center;
  max-width: 1360px; margin: 0 auto;
}
.ft-copy {
  font-size: 11px; color: rgba(255,255,255,0.18); margin: 0;
}
`;

const navLinks = [
  { label: 'Opportunites',             to: ROUTES.OPPORTUNITES },
  { label: 'Infrastructures',          to: ROUTES.CARTE_INTERACTIVE },
  { label: 'Financement et fiscalite', to: ROUTES.FINANCEMENT_FISCALITE },
  { label: 'Reglementations',          to: ROUTES.REGLEMENTATIONS },
  { label: 'E-services',               to: ROUTES.E_SERVICES },
  { label: 'Accords et conventions',   to: ROUTES.ACCORDS_CONVENTIONS },
  { label: 'Incitations',              to: ROUTES.INCITATIONS },
];

const simLinks = [
  { label: 'Simulateur Charte', to: ROUTES.SIMULATEUR_CHARTE },
  { label: 'Simulateur TPME',   to: ROUTES.SIMULATEUR_TPME },
];

export default function FooterSection() {
  return (
    <>
      <style>{CSS}</style>

      <footer id="contact" className="ft">
        <div className="ft-noise" />
        <div className="ft-topline" />
        <div className="ft-glow-b" />
        <div className="ft-glow-tr" />

        <div className="ft-inner">
          <div className="ft-grid">

            {/* ── Col 1: Brand ── */}
            <div className="ft-brand">
              <span className="ft-brand-name">Invest Morocco</span>
              <span className="ft-brand-sub">Official Investment Platform</span>
              <p className="ft-brand-desc">
                Plateforme officielle pour explorer les opportunites d'investissement au Maroc,
                acceder aux services, aux incitations et aux outils de simulation.
              </p>
            </div>

            {/* ── Col 2: Navigation ── */}
            <div>
              <p className="ft-col-title">Navigation</p>
              <div className="ft-col-rule" />
              <ul className="ft-links">
                {navLinks.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="ft-link">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Col 3: Simulateurs ── */}
            <div>
              <p className="ft-col-title">Simulateurs</p>
              <div className="ft-col-rule" />
              <ul className="ft-links">
                {simLinks.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="ft-link">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* ── Col 4: Contact ── */}
            <div>
              <p className="ft-col-title">Contact</p>
              <div className="ft-col-rule" />

              <span className="ft-contact-label">Website</span>
              <a href="https://micepp.gov.ma/fr"><span className="ft-contact-val">www.micepp.gov.ma/</span></a>

            </div>

          </div>

          <div className="ft-divider" />
        </div>

        {/* ── Bottom bar ── */}
        <div className="ft-bottom">
          <p className="ft-copy">
            © {new Date().getFullYear()} Morocco Invest. Tous droits reservés.
          </p>
        </div>

      </footer>
    </>
  );
}