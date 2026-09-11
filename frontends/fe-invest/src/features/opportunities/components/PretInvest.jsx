import { useState, useRef, useEffect } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { GREEN, DARK, DARK_08, DARK_35, WHITE } from "../constants";
import { SectionHeader } from "./Primitives";
import { fetchPretAInvestirOpportunites } from "../../../api/contentApi";

const BG = "#f4f7fb";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&display=swap');

/* Section responsive */
.pret-section {
  background-color: ${BG};
  font-family: 'DM Sans', sans-serif;
  position: relative;
  overflow: hidden;
  padding: clamp(3.5rem, 7vw, 5.5rem) 0 clamp(4rem, 8vw, 7rem);
  border-top: 1px solid ${DARK_08};
}

.pret-content {
  position: relative;
  z-index: 1;
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 clamp(1.25rem, 5vw, 3.5rem);
}

/* Main container */
.pret-main-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  gap: clamp(30px, 5vw, 50px);
}

/* Steps container - DESKTOP: flex row, MOBILE: column */
.pret-steps-container {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: clamp(12px, 2vw, 25px);
  z-index: 20;
  width: 100%;
  flex-wrap: wrap;
}

/* Mobile: column layout */
@media (max-width: 768px) {
  .pret-steps-container {
    flex-direction: column;
    align-items: center;
    gap: clamp(40px, 6vw, 50px);
    flex-wrap: nowrap;
  }
}

/* Wrapper for step + description on mobile */
.pret-step-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  gap: clamp(20px, 3vw, 30px);
}

/* Desktop: step wrapper is just the step */
@media (min-width: 769px) {
  .pret-step-wrapper {
    width: auto;
    gap: 0;
    flex-direction: row;
  }
}

/* Step item - hexagon + divider */
.pret-step-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 25px;
}

@media (max-width: 768px) {
  .pret-step-item {
    gap: clamp(8px, 1.5vw, 25px);
  }
}

/* Step box */
.pret-step-box {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 160px;
  cursor: pointer;
  flex-shrink: 0;
  margin-bottom: 40px;
}

/* Mobile responsive step box */
@media (max-width: 768px) {
  .pret-step-box {
    width: clamp(130px, 22vw, 160px);
    margin-bottom: clamp(30px, 4vw, 40px);
  }
}

/* Hexagon */
.pret-hexagon {
  width: 160px;
  height: 180px;
  background: ${WHITE};
  clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 25;
  transition: all 0.2s ease;
  padding: 16px;
  box-sizing: border-box;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
}

/* Mobile responsive hexagon */
@media (max-width: 768px) {
  .pret-hexagon {
    width: clamp(130px, 22vw, 160px);
    height: clamp(145px, 24vw, 180px);
    padding: clamp(12px, 2vw, 16px);
  }
}

.pret-hexagon:hover {
  transform: scale(1.05);
  box-shadow: 0 12px 28px rgba(0, 98, 51, 0.15);
}

.pret-hexagon-number {
  font-weight: bold;
  font-size: 1.2rem;
  transition: color 0.2s;
  line-height: 1;
}

@media (max-width: 768px) {
  .pret-hexagon-number {
    font-size: clamp(0.95rem, 2vw, 1.2rem);
  }
}

.pret-hexagon-title {
  font-size: 0.9rem;
  font-weight: 600;
  margin-top: 5px;
  text-align: center;
  padding: 0 10px;
  transition: color 0.2s;
  line-height: 1.3;
}

@media (max-width: 768px) {
  .pret-hexagon-title {
    font-size: clamp(0.75rem, 1.5vw, 0.9rem);
    margin-top: clamp(4px, 1vw, 5px);
    padding: 0 clamp(6px, 1vw, 10px);
  }
}

.pret-hexagon-dot {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  margin-top: 10px;
  transition: background 0.2s;
}

@media (max-width: 768px) {
  .pret-hexagon-dot {
    width: clamp(12px, 2vw, 15px);
    height: clamp(12px, 2vw, 15px);
    margin-top: clamp(6px, 1vw, 10px);
  }
}

/* Divider between steps */
.pret-divider {
  color: ${DARK_35};
  font-size: 24px;
  user-select: none;
  flex-shrink: 0;
  padding-top: 75px;
  margin-left: 8px;
  margin-right: 8px;
}

/* Mobile: hide dividers */
@media (max-width: 768px) {
  .pret-divider {
    display: none;
  }
}

/* Neck bridge - DESKTOP only */
.pret-neck-bridge {
  position: absolute;
  bottom: -60px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 90px;
  background: ${WHITE};
  z-index: 5;
  display: none;
}

@media (min-width: 769px) {
  .pret-neck-bridge {
    display: block;
  }
}

/* Merge curves - DESKTOP only */
.pret-merge-curves {
  position: absolute;
  bottom: -60px;
  left: 50%;
  transform: translateX(-50%);
  width: 160px;
  height: 40px;
  z-index: 6;
  pointer-events: none;
  display: none;
}

@media (min-width: 769px) {
  .pret-merge-curves {
    display: block;
  }
}

.pret-curve {
  position: absolute;
  bottom: 0;
  width: 40px;
  height: 40px;
  background: transparent;
  box-shadow: none;
}

.pret-curve-left {
  left: 0;
  border-bottom-right-radius: 30px;
  box-shadow: 15px 15px 0 0 ${WHITE};
}

.pret-curve-right {
  right: 0;
  border-bottom-left-radius: 30px;
  box-shadow: -15px 15px 0 0 ${WHITE};
}

/* Description card - MOBILE under step, DESKTOP at bottom */
.pret-description-card {
  background: ${WHITE};
  width: 100%;
  border-radius: clamp(20px, 3vw, 30px);
  padding: clamp(24px, 4vw, 40px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08);
  border: 1px solid rgba(0, 98, 51, 0.08);
  box-sizing: border-box;
  display: none;
}

/* Mobile: show description under each step */
@media (max-width: 768px) {
  .pret-description-card {
    display: block;
    width: 100%;
  }
}

/* Desktop: hide individual descriptions */
@media (min-width: 769px) {
  .pret-description-card {
    display: none !important;
  }
}

/* Desktop bottom description card */
.pret-description-card-bottom {
  background: ${WHITE};
  width: 100%;
  border-radius: 45px;
  padding: 80px 60px 60px 60px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.05);
  z-index: 2;
  position: relative;
  box-sizing: border-box;
  margin-top: -30px;
  display: block;
}

/* Mobile: hide bottom card and use smaller responsive sizes */
@media (max-width: 768px) {
  .pret-description-card-bottom {
    display: none !important;
    border-radius: clamp(30px, 5vw, 45px);
    padding: clamp(40px, 6vw, 80px) clamp(20px, 4vw, 60px) clamp(40px, 6vw, 60px);
  }
}

/* Description text */
.pret-description-text {
  color: ${DARK};
  opacity: 0.82;
  line-height: 1.85;
  font-size: clamp(0.9rem, 1.3vw, 1.1rem);
  margin: 0;
  font-family: 'DM Sans', sans-serif;
  text-align: justify;
  text-wrap: pretty;
  overflow-wrap: anywhere;
  hyphens: auto;
}

/* Empty state */
.pret-empty-state {
  text-align: center;
  color: #64748b;
  font-size: clamp(13px, 1.5vw, 14px);
}

/* Animation */
@keyframes slideDownFade {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.pret-description-card {
  animation: slideDownFade 0.3s ease-out;
}

/* CRI-Invest CTA — sous le parcours, aligné à droite sur desktop */
.pret-cri-cta-row {
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: clamp(1.25rem, 3vw, 2rem);
  padding-top: clamp(1rem, 2.5vw, 1.75rem);
  border-top: 1px solid rgba(15, 23, 42, 0.08);
  box-sizing: border-box;
}
@media (min-width: 640px) {
  .pret-cri-cta-row {
    justify-content: flex-end;
  }
}
.pret-cri-cta-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: max-content;
  max-width: 100%;
  box-sizing: border-box;
  padding: 7px 18px;
  border-radius: 100px;
  background: linear-gradient(135deg, ${GREEN} 0%, #004d20 100%);
  color: #ffffff;
  text-decoration: none;
  font-weight: 700;
  font-size: 12.5px;
  letter-spacing: 0.01em;
  font-family: 'DM Sans', sans-serif;
  white-space: nowrap;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 20px rgba(0,98,51,0.3);
  transition: transform 0.22s cubic-bezier(0.22,1,0.36,1), box-shadow 0.22s cubic-bezier(0.22,1,0.36,1);
}
.pret-cri-cta-link:hover {
  transform: scale(1.04);
  box-shadow: 0 6px 28px rgba(0,98,51,0.45);
}
.pret-cri-cta-link:active {
  transform: scale(0.96);
}
.pret-cri-cta-link:focus-visible {
  outline: 2px solid rgba(0,98,51,0.45);
  outline-offset: 2px;
}

/* CMS preview: desktop layout even inside a narrow preview column */
.pret-section--preview {
  padding: 3.5rem 0 5rem;
}
.pret-section--preview .pret-steps-container {
  flex-direction: row !important;
  align-items: flex-start !important;
  justify-content: center;
  flex-wrap: wrap;
  gap: 16px;
}
.pret-section--preview .pret-step-wrapper {
  width: auto !important;
  flex-direction: row !important;
  gap: 0 !important;
}
.pret-section--preview .pret-step-box {
  width: 160px !important;
  margin-bottom: 40px !important;
}
.pret-section--preview .pret-hexagon {
  width: 160px !important;
  height: 180px !important;
  padding: 16px !important;
}
.pret-section--preview .pret-hexagon-number {
  font-size: 1.2rem !important;
}
.pret-section--preview .pret-hexagon-title {
  font-size: 0.9rem !important;
}
.pret-section--preview .pret-divider {
  display: block !important;
}
.pret-section--preview .pret-neck-bridge,
.pret-section--preview .pret-merge-curves {
  display: block !important;
}
.pret-section--preview .pret-description-card {
  display: none !important;
}
.pret-section--preview .pret-description-card-bottom {
  display: block !important;
  border-radius: 45px;
  padding: 80px 60px 60px;
}
.pret-section--preview .pret-cri-cta-row {
  justify-content: flex-end;
}
`;

export function PretInvest({ previewMode = false, previewData = null }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [items, setItems] = useState(previewMode && Array.isArray(previewData) ? previewData : []);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (previewMode) {
      setItems(Array.isArray(previewData) ? previewData : []);
      setActiveStep(0);
      return undefined;
    }
    let cancelled = false;
    fetchPretAInvestirOpportunites()
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setItems(data);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => { cancelled = true; };
  }, [previewMode, previewData]);

  const hasContent = items.length > 0;
  const currentStepItems = hasContent ? items.map((item, idx) => ({ ...item, stepIndex: idx + 1 })) : [];
  const currentItem = hasContent ? items[activeStep] : null;

  const handleStepClick = (idx) => setActiveStep(idx);

  return (
    <>
      <style>{CSS}</style>
      <section id={previewMode ? undefined : "pret-invest"} ref={ref} className={`pret-section${previewMode ? " pret-section--preview" : ""}`}>
        <div className="pret-content">
          <SectionHeader
            kicker="Parcours investisseur"
            title="Prêt à investir au "
            accent="Maroc"
            inView={inView}
          />

          <div className="pret-main-container">
            {/* Stepper Row */}
            {hasContent && (
              <div className="pret-steps-container">
                {currentStepItems.map((step, idx) => {
                  const isActive = activeStep === idx;
                  return (
                    <div key={step.id || idx} className="pret-step-wrapper">
                      <div className="pret-step-item">
                        <div className="pret-step-box" onClick={() => handleStepClick(idx)}>
                          {/* Hexagon */}
                          <div className="pret-hexagon">
                            <span className="pret-hexagon-number" style={{ color: isActive ? GREEN : DARK_35 }}>
                              {step.stepIndex}
                            </span>
                            <span
                              className="pret-hexagon-title"
                              style={{ color: isActive ? DARK : DARK_35 }}
                            >
                              {step.title}
                            </span>
                            <div
                              className="pret-hexagon-dot"
                              style={{ background: isActive ? GREEN : DARK_08 }}
                            />
                          </div>

                          {/* Neck bridge - DESKTOP only */}
                          {isActive && <div className="pret-neck-bridge" />}

                          {/* Merge curves - DESKTOP only */}
                          {isActive && (
                            <div className="pret-merge-curves">
                              <div className="pret-curve pret-curve-left" />
                              <div className="pret-curve pret-curve-right" />
                            </div>
                          )}
                        </div>

                        {idx < currentStepItems.length - 1 && (
                          <div className="pret-divider">⁝⁝⁝</div>
                        )}
                      </div>

                      {/* Description Card - MOBILE only, under each step */}
                      <AnimatePresence>
                        {isActive && (
                          <motion.div
                            className="pret-description-card"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.3 }}
                          >
                            {step.description && (
                              <p className="pret-description-text">
                                {step.description}
                              </p>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Desktop Bottom Description Card */}
            {hasContent && (
              <div className="pret-description-card-bottom">
                {currentItem && (
                  <p className="pret-description-text">
                    {currentItem.description}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="pret-cri-cta-row">
            <a
              className="pret-cri-cta-link"
              href="https://www.cri-invest.ma/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Démarrer votre dossier sur CRI-Invest (nouvel onglet)"
            >
              <span>Démarrer votre dossier</span>
              <ArrowUpRight
                size={13}
                strokeWidth={2.4}
                aria-hidden
                style={{ flexShrink: 0, opacity: 0.95 }}
              />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}