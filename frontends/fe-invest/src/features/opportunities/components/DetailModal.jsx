import { motion } from 'framer-motion';
import { X, MapPin, BarChart3, Coins, TrendingUp, Clock, Users, Mail, Phone, FileText, Download, Globe } from 'lucide-react';
import { GREEN, GREEN_DIM, GREEN_SOFT, DARK, DARK_08, DARK_05 } from '../constants';
import { OrgBadge, StatusBadge } from './Primitives';
import { downloadPDF } from '../utils/downloadProjectPDF';
import { PROJET_FIELD_LABELS } from '../../../data/banqueProjetsSchema';

const MODAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,400;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

/* Overlay */
.op-modal-ov {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(5px);
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: clamp(12px, 3vw, 24px);
  animation: fadeIn 0.22s ease-out;
  overflow-y: auto;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Modal box */
.op-modal-box {
  position: relative;
  background: #ffffff;
  border-radius: clamp(24px, 5vw, 40px);
  box-shadow: 0 30px 100px rgba(0, 0, 0, 0.14), 0 12px 50px rgba(0, 0, 0, 0.1);
  max-height: 90vh;
  width: 100%;
  max-width: 960px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: slideUp 0.32s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(28px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* Green top accent line */
.op-modal-accent {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, transparent 0%, ${GREEN} 30%, #00b856 70%, transparent 100%);
  z-index: 2;
}

/* Scrollable content */
.op-modal-scroll {
  overflow-y: auto;
  overflow-x: hidden;
  flex: 1;
  scroll-behavior: smooth;
}

.op-modal-scroll::-webkit-scrollbar {
  width: 6px;
}

.op-modal-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.op-modal-scroll::-webkit-scrollbar-thumb {
  background: rgba(0, 98, 51, 0.2);
  border-radius: 3px;
}

.op-modal-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 98, 51, 0.4);
}

/* Close button */
.op-modal-close {
  position: absolute;
  top: clamp(20px, 3vw, 28px);
  right: clamp(20px, 3vw, 28px);
  width: 48px;
  height: 48px;
  border-radius: 14px;
  border: 1.5px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.95);
  color: ${DARK};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 10;
}

.op-modal-close:hover {
  border-color: ${GREEN_DIM};
  background: ${GREEN_SOFT};
  color: ${GREEN};
  transform: scale(1.08) rotate(90deg);
}

/* Header section */
.op-modal-header {
  position: relative;
  padding: clamp(32px, 5vw, 48px);
  padding-right: clamp(32px, 5vw, 48px) + 70px;
  background: linear-gradient(135deg, #ffffff 0%, rgba(0, 98, 51, 0.01) 100%);
  border-bottom: 1px solid rgba(0, 98, 51, 0.06);
}

/* Badges row */
.op-modal-badges {
  display: flex;
  align-items: center;
  gap: clamp(8px, 1.5vw, 12px);
  flex-wrap: wrap;
  margin-bottom: clamp(14px, 2vw, 20px);
}

/* Title */
.op-modal-title {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(1.5rem, 4.5vw, 2.4rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: ${DARK};
  margin: 0 0 clamp(12px, 1.5vw, 18px);
}

/* Location */
.op-modal-location {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(13px, 1.4vw, 14px);
  color: ${DARK};
  margin-top: clamp(12px, 1.5vw, 16px);
}

.op-modal-location svg {
  color: ${GREEN};
  flex-shrink: 0;
  width: clamp(16px, 2vw, 18px);
  height: clamp(16px, 2vw, 18px);
}

/* Content area */
.op-modal-content {
  padding: clamp(32px, 5vw, 48px);
  display: flex;
  flex-direction: column;
  gap: clamp(32px, 4vw, 48px);
}

/* Financing program */
.op-modal-financing {
  padding: clamp(18px, 2.5vw, 26px);
  border-radius: 16px;
  border: 1.5px solid ${GREEN_DIM};
  background: linear-gradient(135deg, ${GREEN_SOFT} 0%, rgba(0, 98, 51, 0.08) 100%);
}

.op-modal-financing-label {
  font-family: 'DM Sans', sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: ${GREEN};
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.op-modal-financing-text {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(13px, 1.4vw, 14px);
  line-height: 1.7;
  color: ${DARK};
  margin: 0;
}

/* Two column layout */
.op-modal-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: clamp(28px, 4vw, 40px);
}

@media (min-width: 768px) {
  .op-modal-grid {
    grid-template-columns: 1fr 340px;
  }
}

@media (min-width: 1024px) {
  .op-modal-grid {
    grid-template-columns: 1fr 380px;
  }
}

/* Text sections */
.op-modal-text-section {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: clamp(28px, 3vw, 36px);
}

.op-modal-text-block h3 {
  font-family: 'DM Sans', sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: ${GREEN};
  margin: 0 0 clamp(12px, 1.5vw, 16px);
  padding: 0;
  display: block;
}

.op-modal-text-block p {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(13px, 1.4vw, 14px);
  line-height: 1.8;
  color: ${DARK};
  margin: 0;
}

/* Sidebar */
.op-modal-sidebar {
  display: flex;
  flex-direction: column;
  gap: clamp(16px, 2vw, 20px);
}

/* Metrics box */
.op-modal-metrics {
  padding: clamp(20px, 2.5vw, 28px);
  border-radius: 16px;
  border: 1.5px solid ${DARK_08};
  background: linear-gradient(135deg, rgba(0, 98, 51, 0.03) 0%, ${DARK_05} 100%);
}

.op-modal-metrics-header {
  font-family: 'DM Sans', sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: ${GREEN};
  margin-bottom: clamp(14px, 1.5vw, 18px);
  display: flex;
  align-items: center;
  gap: 8px;
}

.op-modal-metric {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: clamp(10px, 1.5vw, 14px) 0;
  border-bottom: 1px solid ${DARK_05};
}

.op-modal-metric:last-child {
  border-bottom: none;
}

.op-modal-metric-label {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(12px, 1.3vw, 13px);
  font-weight: 500;
  color: ${DARK};
  flex: 1;
}

.op-modal-metric-label svg {
  color: ${GREEN};
  opacity: 0.9;
  flex-shrink: 0;
  width: 16px;
  height: 16px;
}

.op-modal-metric-value {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(12px, 1.3vw, 13px);
  font-weight: 700;
  color: ${GREEN};
  word-break: break-word;
  text-align: right;
  flex-shrink: 1;
}

/* Contact box */
.op-modal-contact {
  padding: clamp(20px, 2.5vw, 28px);
  border-radius: 16px;
  border: 1.5px solid ${GREEN_DIM};
  background: linear-gradient(135deg, ${GREEN_SOFT} 0%, rgba(0, 98, 51, 0.08) 100%);
}

.op-modal-contact-header {
  font-family: 'DM Sans', sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: ${GREEN};
  margin-bottom: clamp(12px, 1.5vw, 16px);
  display: flex;
  align-items: center;
  gap: 8px;
}

.op-modal-contact-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(12px, 1.3vw, 13px);
  line-height: 1.6;
  color: ${DARK};
}

.op-modal-contact-item:last-child {
  margin-bottom: 0;
}

.op-modal-contact-item svg {
  color: ${GREEN};
  flex-shrink: 0;
  margin-top: 2px;
  width: 16px;
  height: 16px;
}

.op-modal-contact-item a {
  color: ${GREEN};
  text-decoration: none;
  font-weight: 600;
  word-break: break-all;
  transition: opacity 0.2s;
}

.op-modal-contact-item a:hover {
  opacity: 0.8;
}

/* Details section */
.op-modal-details {
  border-top: 1.5px solid ${DARK_08};
  padding-top: clamp(28px, 4vw, 36px);
}

.op-modal-details-header {
  font-family: 'DM Sans', sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: ${GREEN};
  margin-bottom: clamp(18px, 2vw, 24px);
  display: flex;
  align-items: center;
  gap: 8px;
}

.op-modal-details-table {
  border-radius: 12px;
  border: 1.5px solid ${DARK_08};
  overflow: hidden;
}

.op-modal-details-row {
  display: grid;
  grid-template-columns: clamp(120px, 25vw, 180px) 1fr;
  gap: clamp(12px, 2vw, 16px);
  padding: clamp(12px, 1.5vw, 16px) clamp(16px, 2vw, 20px);
  border-bottom: 1px solid ${DARK_05};
  align-items: start;
  word-break: break-word;
  overflow: hidden;
}

.op-modal-details-row:last-child {
  border-bottom: none;
}

.op-modal-details-row:nth-child(even) {
  background: rgba(0, 98, 51, 0.01);
}

.op-modal-details-label {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(11px, 1.2vw, 12px);
  font-weight: 700;
  color: ${DARK};
  word-break: break-word;
}

.op-modal-details-value {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(12px, 1.3vw, 13px);
  color: ${DARK};
  line-height: 1.6;
  word-break: break-word;
  overflow-wrap: break-word;
}

/* Footer */
.op-modal-footer {
  padding: clamp(24px, 3vw, 32px);
  border-top: 1.5px solid ${DARK_08};
  background: rgba(0, 98, 51, 0.01);
  display: flex;
  align-items: center;
  gap: clamp(12px, 2vw, 20px);
  flex-wrap: wrap;
}

.op-modal-download-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: clamp(12px, 1.5vw, 14px) clamp(22px, 3vw, 32px);
  border-radius: 12px;
  border: 1.5px solid ${GREEN_DIM};
  background: linear-gradient(135deg, ${GREEN} 0%, #00a050 100%);
  color: #ffffff;
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(12px, 1.2vw, 13px);
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
  white-space: nowrap;
  letter-spacing: 0.05em;
}

.op-modal-download-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 36px rgba(0, 98, 51, 0.25);
}

.op-modal-footer-note {
  font-family: 'DM Sans', sans-serif;
  font-size: clamp(11px, 1.2vw, 12px);
  color: ${DARK};
  margin: 0;
}

/* Mobile responsive */
@media (max-width: 767px) {
  .op-modal-grid {
    grid-template-columns: 1fr;
  }

  .op-modal-ref {
    margin-left: 0;
    flex-basis: 100%;
  }

  .op-modal-details-row {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .op-modal-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .op-modal-download-btn {
    width: 100%;
  }
}

/* Very small screens */
@media (max-width: 480px) {
  .op-modal-ov {
    padding: 8px;
  }

  .op-modal-box {
    border-radius: 20px;
  }

  .op-modal-header {
    padding: clamp(24px, 3vw, 32px);
    padding-right: clamp(24px, 3vw, 32px) + 60px;
  }

  .op-modal-content {
    padding: clamp(20px, 3vw, 28px);
  }

  .op-modal-close {
    width: 44px;
    height: 44px;
  }
}
`;

export function DetailModal({ project, onClose }) {
  if (!project) return null;

  return (
    <>
      <style>{MODAL_CSS}</style>
      <motion.div
        className="op-modal-ov"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        onClick={onClose}
      >
        <motion.div
          className="op-modal-box"
          initial={{ opacity: 0, scale: 0.96, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 28 }}
          transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Accent line */}
          <div className="op-modal-accent" />

          {/* Close button */}
          <button type="button" onClick={onClose} aria-label="Fermer" className="op-modal-close">
            <X size={20} />
          </button>

          {/* Header */}
          <div className="op-modal-header">
            <div className="op-modal-badges">
              {project.organisme_source && <OrgBadge src={project.organisme_source} />}
              {project.etat_disponibilite_projet && <StatusBadge status={project.etat_disponibilite_projet} />}
              {(project.secteur || project.secteur_unifie) && (
                <span style={{
                  fontFamily: "'DM Sans',sans-serif",
                  fontSize: '9px',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: GREEN,
                  background: GREEN_SOFT,
                  border: `1px solid ${GREEN_DIM}`,
                  padding: '5px 12px',
                  borderRadius: 20,
                }}>{project.secteur || project.secteur_unifie}</span>
              )}

            </div>
            <h1 className="op-modal-title">{project.intitule_projet}</h1>
            {[project.region, project.province_prefecture, project.organisme_source].filter(Boolean).length > 0 && (
              <div className="op-modal-location">
                <MapPin size={16} />
                {[project.region, project.province_prefecture, project.organisme_source].filter(Boolean).join(' · ')}
              </div>
            )}
          </div>

          {/* Scrollable content */}
          <div className="op-modal-scroll">
            <div className="op-modal-content">
              {/* Financing */}
              {project.programme_financement && (
                <div className="op-modal-financing">
                  <div className="op-modal-financing-label">
                    <Globe size={12} />
                    Programme(s) de financement
                  </div>
                  <p className="op-modal-financing-text">{project.programme_financement}</p>
                </div>
              )}

              {/* Main grid */}
              <div className="op-modal-grid">
                {/* Left: Text sections */}
                <div className="op-modal-text-section">
                  {[
                    { label: 'Description', val: project.description },
                    { label: 'Opportunité', val: project.opportunite },
                    { label: 'Analyse sectorielle', val: project.analyse_sectorielle },
                  ]
                    .filter(({ val }) => val)
                    .map(({ label, val }) => (
                      <div key={label} className="op-modal-text-block">
                        <h3>{label}</h3>
                        <p>{val}</p>
                      </div>
                    ))}
                </div>

                {/* Right: Sidebar */}
                <div className="op-modal-sidebar">
                  {/* Metrics */}
                  {[project.montant_investissement, project.estimation_tri_moyen_pct, project.delai_roi, project.palier_investissement, project.palier_emplois].some(Boolean) && (
                    <div className="op-modal-metrics">
                      <div className="op-modal-metrics-header">
                        <BarChart3 size={12} />
                        Chiffres clés
                      </div>
                      {[
                        { icon: Coins, label: 'Montant', val: project.montant_investissement },
                        { icon: TrendingUp, label: 'TRI estimé', val: project.estimation_tri_moyen_pct },
                        { icon: Clock, label: 'Délai ROI', val: project.delai_roi },
                        { icon: BarChart3, label: 'Palier invest.', val: project.palier_investissement },
                        { icon: Users, label: 'Palier emplois', val: project.palier_emplois },
                      ]
                        .filter(({ val }) => val)
                        .map(({ icon: Icon, label, val }) => (
                          <div key={label} className="op-modal-metric">
                            <span className="op-modal-metric-label">
                              <Icon />
                              {label}
                            </span>
                            <span className="op-modal-metric-value">{val}</span>
                          </div>
                        ))}
                    </div>
                  )}

                  {/* Contact */}
                  {(project.contact_regional || project.num_tel || project.email) && (
                    <div className="op-modal-contact">
                      <div className="op-modal-contact-header">
                        <Mail size={12} />
                        Contact
                      </div>
                      {project.contact_regional && (
                        <div className="op-modal-contact-item">{project.contact_regional}</div>
                      )}
                      {project.num_tel && (
                        <div className="op-modal-contact-item">
                          <Phone size={14} />
                          <a href={`tel:${project.num_tel.replace(/\s/g, '')}`}>{project.num_tel}</a>
                        </div>
                      )}
                      {project.email && (
                        <div className="op-modal-contact-item">
                          <Mail size={14} />
                          <a href={`mailto:${project.email}`}>{project.email}</a>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Details table */}
              {(() => {
                if (!PROJET_FIELD_LABELS) return null;
                const skip = new Set(['description', 'intitule_projet', 'reference_projet', 'opportunite', 'analyse_sectorielle', 'contact_regional', 'num_tel', 'email', 'region', 'province_prefecture', 'organisme_source', 'secteur', 'programme_financement', 'etat_disponibilite_projet', 'montant_investissement', 'estimation_tri_moyen_pct', 'delai_roi', 'palier_investissement', 'palier_emplois', 'id', 'secteur_unifie']);
                const rows = Object.entries(PROJET_FIELD_LABELS).filter(([k]) => !skip.has(k) && project[k] != null && project[k] !== '');
                if (!rows.length) return null;
                return (
                  <div className="op-modal-details">
                    <div className="op-modal-details-header">
                      <FileText size={12} />
                      Informations détaillées
                    </div>
                    <div className="op-modal-details-table">
                      {rows.map(([k, label]) => (
                        <div key={k} className="op-modal-details-row">
                          <span className="op-modal-details-label">{label}</span>
                          <span className="op-modal-details-value">
                            {Array.isArray(project[k]) ? project[k].join(' ; ') : String(project[k])}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Footer */}
          <div className="op-modal-footer">
            <button type="button" onClick={() => downloadPDF(project)} className="op-modal-download-btn">
              <Download size={16} />
              Télécharger la fiche PDF
            </button>
            <p className="op-modal-footer-note">Document de gouvernance · Non contractuel</p>
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}