import { useEffect, useState } from "react";
import {
  getSectors,
  getActivities,
  getProjects,
  getLandTypes,
  getNationalities,
  postSimulation,
} from "./parcoursApi";
import "./parcours.css";

function displayHost(url) {
  if (!url) return null;
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

function telHref(phone) {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : undefined;
}

/* ——— Icons ——— */

function UserIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 19c1.5-3.5 4-5 7-5s5.5 1.5 7 5" />
    </svg>
  );
}

function DocHeaderIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M7 3h8l5 5v13H7z" />
      <path d="M15 3v5h5" />
      <path d="M9 13h6M9 17h4" />
    </svg>
  );
}

function JourneyHeaderIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="7" r="3" />
      <circle cx="6" cy="17" r="2.2" />
      <circle cx="18" cy="17" r="2.2" />
      <path d="M12 10v2M10.5 13.5 7.5 15.5M13.5 13.5l3 2" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15" />
      <path d="M5 19c4-4 7-7 9-11" />
    </svg>
  );
}

function BriefcaseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19V5M4 19h16" />
      <path d="M8 16v-5M12 16V8M16 16v-8" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9z" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6.5 3h3l2 5-2 1.5a12 12 0 0 0 5 5L16 13l5 2v3c0 1-1 2-2.2 2A16 16 0 0 1 3 5.2C3 4 4 3 5 3h1.5z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 11h18" />
    </svg>
  );
}

function LampIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M9 18h6" />
      <path d="M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10.5V15h8v-1.5A6 6 0 0 0 12 3z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.5 5.43" />
      <path d="M14 11a5 5 0 0 0-7.07 0L4.81 13.12a5 5 0 0 0 7.07 7.07L13.5 18.57" />
    </svg>
  );
}

function DocListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M7 3h8l5 5v13H7z" />
      <path d="M15 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}

function SelectField({ id, label, icon, value, onChange, required, disabled, placeholder, options }) {
  return (
    <div className="pi-field">
      <label htmlFor={id}>{label}</label>
      <div className={`pi-select-wrap${disabled ? " is-disabled" : ""}`}>
        <span className="pi-select-icon" aria-hidden="true">
          {icon}
        </span>
        <select id={id} value={value} onChange={onChange} required={required} disabled={disabled}>
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 7 9-7" />
    </svg>
  );
}

function DetailRow({ icon, label, children }) {
  return (
    <div className="pi-detail-row">
      <span className="pi-detail-icon" aria-hidden="true">
        {icon}
      </span>
      <div className="pi-detail-copy">
        <span className="pi-detail-label">{label}</span>
        <div className="pi-detail-value">{children}</div>
      </div>
    </div>
  );
}

function StepDetail({ step, total }) {
  const site = displayHost(step.url);

  return (
    <section className="pi-card pi-col-detail" aria-label="Informations de l’étape">
      <div className="pi-detail-head">
        <p className="pi-step-badge">
          Étape {step.stepOrder} sur {total}
        </p>
        <h2>{step.authorizationName}</h2>
      </div>

      <div className="pi-detail-body">
        <DetailRow icon={<CalendarIcon />} label="Durée estimée">
          <strong>{step.durationDays} jours</strong>
        </DetailRow>

        <DetailRow icon={<HomeIcon />} label="Organisme">
          <strong>{step.administration || "—"}</strong>
        </DetailRow>

        {step.administrationType ? (
          <DetailRow icon={<BriefcaseIcon />} label="Type">
            {step.administrationType}
          </DetailRow>
        ) : null}

        {step.administrationDescription ? (
          <DetailRow icon={<DocHeaderIcon />} label="Description">
            <span className="pi-multiline">{step.administrationDescription}</span>
          </DetailRow>
        ) : null}

        {step.authorizationAddress ? (
          <DetailRow icon={<PinIcon />} label="Adresse">
            <span className="pi-multiline">{step.authorizationAddress}</span>
          </DetailRow>
        ) : null}

        {step.authorizationPhone ? (
          <DetailRow icon={<PhoneIcon />} label="Téléphone">
            <a href={telHref(step.authorizationPhone)}>{step.authorizationPhone}</a>
          </DetailRow>
        ) : null}

        {step.authorizationEmail ? (
          <DetailRow icon={<MailIcon />} label="Email">
            <a href={`mailto:${step.authorizationEmail}`}>{step.authorizationEmail}</a>
          </DetailRow>
        ) : null}

        {site && step.url ? (
          <DetailRow icon={<GlobeIcon />} label="Site web">
            <a href={step.url} target="_blank" rel="noreferrer">
              {site}
            </a>
          </DetailRow>
        ) : null}

        {step.authorizationMission ? (
          <div className="pi-block">
            <h3>
              <LinkIcon /> Mission / rôle
            </h3>
            <p>{step.authorizationMission}</p>
          </div>
        ) : null}

        {step.description ? (
          <div className="pi-block">
            <h3>
              <LinkIcon /> Objectif
            </h3>
            <p>{step.description}</p>
          </div>
        ) : null}

        <div className="pi-block">
          <h3>
            <DocListIcon /> Documents requis
          </h3>
          {step.requiredDocuments?.length > 0 ? (
            <ul>
              {step.requiredDocuments.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          ) : (
            <p className="pi-muted">Aucun document listé pour cette étape.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function ParcoursInvestissementPage() {
  const [sectors, setSectors] = useState([]);
  const [activities, setActivities] = useState([]);
  const [projects, setProjects] = useState([]);
  const [lands, setLands] = useState([]);
  const [nats, setNats] = useState([]);
  const [sectorId, setSectorId] = useState("");
  const [activityId, setActivityId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [landId, setLandId] = useState("");
  const [natId, setNatId] = useState("");
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState(null);
  const [unavailable, setUnavailable] = useState(null);
  const [result, setResult] = useState(null);
  const [selectedStep, setSelectedStep] = useState(0);

  const formComplete = Boolean(sectorId && activityId && projectId && landId && natId);

  useEffect(() => {
    Promise.all([getSectors(), getLandTypes(), getNationalities()])
      .then(([s, l, n]) => {
        setSectors(s);
        setLands(l);
        setNats(n);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setActivityId("");
    setActivities([]);
    setProjectId("");
    setProjects([]);
    setUnavailable(null);
    if (!sectorId) return;
    getActivities(sectorId)
      .then(setActivities)
      .catch((e) => setError(e.message));
  }, [sectorId]);

  useEffect(() => {
    setProjectId("");
    setProjects([]);
    setUnavailable(null);
    if (!activityId) return;
    getProjects(activityId)
      .then(setProjects)
      .catch((e) => setError(e.message));
  }, [activityId]);

  function clearOutcome() {
    setResult(null);
    setUnavailable(null);
    setError(null);
    setSelectedStep(0);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setUnavailable(null);
    if (!formComplete) {
      setError("Veuillez renseigner tous les champs du formulaire avant de simuler.");
      return;
    }
    setSimulating(true);
    try {
      const data = await postSimulation({
        sectorId: Number(sectorId),
        activityId: Number(activityId),
        investmentProjectId: Number(projectId),
        landTypeId: Number(landId),
        nationalityId: Number(natId),
      });
      if (!data?.journey?.length) {
        setResult(null);
        setUnavailable(
          "Ce parcours d’investissement n’est pas disponible pour la combinaison sélectionnée."
        );
        return;
      }
      setResult(data);
      setSelectedStep(0);
    } catch (err) {
      setResult(null);
      const code = err?.code || err?.data?.code;
      if (code === "SCENARIO_NOT_FOUND" || code === "PARCOURS_UNAVAILABLE" || err?.status === 404) {
        setUnavailable(
          err?.message ||
            "Ce parcours d’investissement n’est pas disponible pour la combinaison sélectionnée."
        );
        setError(null);
      } else {
        setUnavailable(null);
        setError(err?.message || "Simulation impossible.");
      }
    } finally {
      setSimulating(false);
    }
  }

  if (loading) {
    return (
      <div className="parcours-sim">
        <p className="pi-loading">Chargement du simulateur…</p>
      </div>
    );
  }

  const current = result?.journey?.[selectedStep];
  const journeyCount = result?.journey?.length || 0;
  const showSidePanels = Boolean(result || unavailable);

  return (
    <div className={`parcours-sim${showSidePanels ? " is-result" : ""}`}>
      <div className={`pi-stage${showSidePanels ? " is-result" : ""}`}>
        <form className={`pi-card pi-col-form${showSidePanels ? " is-compact" : ""}`} onSubmit={onSubmit} noValidate>
          <div className="pi-form-head">
            <div className={`pi-form-icon${showSidePanels ? " is-doc" : ""}`} aria-hidden="true">
              {showSidePanels ? <DocHeaderIcon /> : <UserIcon />}
            </div>
            <div>
              {showSidePanels ? (
                <>
                  <h2 className="pi-form-title-caps">Formulaire investisseur</h2>
                  <p className="pi-form-sub">Ajustez les critères pour actualiser le parcours proposé.</p>
                </>
              ) : (
                <>
                  <p className="pi-step-badge">Votre projet d’investissement</p>
                  <h2 className="pi-form-title">Simulateur de parcours</h2>
                  <p className="pi-form-sub">
                    Décrivez votre projet pour découvrir les démarches et autorisations qui lui sont applicables.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className={showSidePanels ? "pi-form-scroll" : undefined}>
            <h3 className="pi-section">Informations générales</h3>

            <div className="pi-grid">
              <SelectField
                id="sector"
                label="Secteur"
                icon={<LeafIcon />}
                value={sectorId}
                onChange={(e) => {
                  setSectorId(e.target.value);
                  clearOutcome();
                }}
                required
                placeholder="Sélectionnez un secteur"
                options={sectors}
              />
              <SelectField
                id="activity"
                label="Activité"
                icon={<BriefcaseIcon />}
                value={activityId}
                onChange={(e) => {
                  setActivityId(e.target.value);
                  setUnavailable(null);
                  setError(null);
                  setResult(null);
                }}
                required
                disabled={!sectorId}
                placeholder={sectorId ? "Sélectionnez une activité" : "Choisissez d’abord un secteur"}
                options={activities}
              />
              <SelectField
                id="project"
                label="Projet d’investissement"
                icon={<ChartIcon />}
                value={projectId}
                onChange={(e) => {
                  setProjectId(e.target.value);
                  setUnavailable(null);
                  setError(null);
                  setResult(null);
                }}
                required
                disabled={!activityId}
                placeholder={activityId ? "Sélectionnez un projet" : "Choisissez d’abord une activité"}
                options={projects}
              />
              <SelectField
                id="land"
                label="Type de foncier"
                icon={showSidePanels ? <PinIcon /> : <MapIcon />}
                value={landId}
                onChange={(e) => {
                  setLandId(e.target.value);
                  setUnavailable(null);
                  setError(null);
                  setResult(null);
                }}
                required
                placeholder="Sélectionnez le type de foncier"
                options={lands}
              />
              <SelectField
                id="nat"
                label="Nationalité"
                icon={<GlobeIcon />}
                value={natId}
                onChange={(e) => {
                  setNatId(e.target.value);
                  setUnavailable(null);
                  setError(null);
                  setResult(null);
                }}
                required
                placeholder="Sélectionnez votre nationalité"
                options={nats}
              />
            </div>

            {!showSidePanels && (
              <div className="pi-tip" role="note">
                <span className="pi-tip-icon" aria-hidden="true">
                  <LampIcon />
                </span>
                <div>
                  <strong>Conseil</strong>
                  <p>Renseignez tous les champs pour lancer la simulation et obtenir un parcours pertinent.</p>
                </div>
              </div>
            )}

            {result && (
              <div className="pi-summary" aria-label="Résumé de votre sélection">
                <h4>Résumé de votre sélection</h4>
                <div className="pi-summary-row">
                  <span>Secteur</span>
                  <strong>{result.summary.sector}</strong>
                </div>
                <div className="pi-summary-row">
                  <span>Activité</span>
                  <strong>{result.summary.activity}</strong>
                </div>
                <div className="pi-summary-row">
                  <span>Projet</span>
                  <strong>{result.summary.investmentProject}</strong>
                </div>
                <div className="pi-summary-row">
                  <span>Type de foncier</span>
                  <strong>{result.summary.landType}</strong>
                </div>
                <div className="pi-summary-row">
                  <span>Nationalité</span>
                  <strong>{result.summary.nationality}</strong>
                </div>
                <div className="pi-summary-row is-total">
                  <span>Durée totale estimée</span>
                  <strong>{result.summary.totalDurationDays} jours</strong>
                </div>
              </div>
            )}

            {error && (
              <p className="pi-error" role="alert">
                {error}
              </p>
            )}
            {!formComplete && !error && (
              <p className="pi-form-hint">Tous les champs sont obligatoires pour simuler le parcours.</p>
            )}
          </div>

          <div className="pi-actions">
            <button
              type="button"
              className="pi-btn pi-btn-ghost"
              disabled={!result && !unavailable}
              onClick={clearOutcome}
            >
              ← Précédent
            </button>
            <button
              type="submit"
              className="pi-btn pi-btn-primary"
              disabled={simulating || !formComplete}
              title={!formComplete ? "Renseignez tous les champs pour simuler" : undefined}
            >
              {simulating ? "Simulation…" : result || unavailable ? "Mettre à jour →" : "Simuler mon parcours →"}
            </button>
          </div>
        </form>

        {unavailable && (
          <aside className="pi-card pi-col-unavailable" role="status" aria-live="polite">
            <div className="pi-unavailable">
              <div className="pi-unavailable-icon" aria-hidden="true">
                <JourneyHeaderIcon />
              </div>
              <h2>Parcours non disponible</h2>
              <p>{unavailable}</p>
              <p className="pi-muted">
                Modifiez vos critères (secteur, activité, projet, foncier ou nationalité) puis relancez la simulation.
              </p>
            </div>
          </aside>
        )}

        {result && (
          <aside className="pi-card pi-col-journey" aria-label="Parcours d’investissement">
            <div className="pi-journey-head">
              <div className="pi-form-icon is-doc" aria-hidden="true">
                <JourneyHeaderIcon />
              </div>
              <div>
                <h2 className="pi-form-title-caps">Votre parcours</h2>
                <p className="pi-form-sub">
                  {journeyCount} étape{journeyCount > 1 ? "s" : ""} identifiée{journeyCount > 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="pi-journey-list">
              {result.journey.map((step, index) => (
                <button
                  type="button"
                  className={`pi-step${index === selectedStep ? " is-selected" : ""}`}
                  key={step.stepOrder}
                  onClick={() => setSelectedStep(index)}
                  aria-current={index === selectedStep ? "step" : undefined}
                >
                  <span className="pi-step-num">{String(step.stepOrder).padStart(2, "0")}</span>
                  <span className="pi-step-title">{step.authorizationName}</span>
                  <span className="pi-step-days">
                    <ClockIcon /> {step.durationDays} jours
                  </span>
                </button>
              ))}
            </div>

            <div className="pi-journey-footer">
              <CalendarIcon />
              <span>Durée totale estimée</span>
              <strong>{result.summary.totalDurationDays} jours</strong>
            </div>
          </aside>
        )}

        {result && current && <StepDetail step={current} total={journeyCount} />}
      </div>
    </div>
  );
}
