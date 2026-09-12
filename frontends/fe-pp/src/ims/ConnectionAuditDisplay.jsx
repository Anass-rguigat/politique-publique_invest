import { Globe, Monitor, Router, Wifi } from "lucide-react";
import { connectionContextRowsFr } from "./auditLogPresentation";

/**
 * Affiche le contexte réseau / navigateur enregistré à la connexion.
 * variant compact : bandeau dans l'en-tête IMS ; full : fiche journal détaillée.
 */
export default function ConnectionAuditDisplay({ meta, variant = "full" }) {
  const rows = connectionContextRowsFr(meta);
  if (rows.length === 0) {
    if (variant === "full") {
      return (
        <p className="ind-section-desc" style={{ margin: 0 }}>
          Aucun contexte de connexion enregistré pour cet événement.
        </p>
      );
    }
    return null;
  }

  if (variant === "compact") {
    const m = meta || {};
    const loc = [m.geo_city, m.geo_region, m.geo_country].filter(Boolean).join(", ");
    return (
      <div className="ims-conn-compact">
        <div className="ims-conn-compact-grid">
          <div className="ims-conn-chip">
            <Router size={14} aria-hidden />
            <div>
              <span className="ims-conn-chip-lbl">Adresse IP</span>
              <span className="ims-conn-chip-val">{m.ip_address || "—"}</span>
            </div>
          </div>
          <div className="ims-conn-chip">
            <Globe size={14} aria-hidden />
            <div>
              <span className="ims-conn-chip-lbl">Localisation (indicative)</span>
              <span className="ims-conn-chip-val">{loc || m.geo_note || "—"}</span>
            </div>
          </div>
          <div className="ims-conn-chip">
            <Monitor size={14} aria-hidden />
            <div>
              <span className="ims-conn-chip-lbl">Navigateur / système</span>
              <span className="ims-conn-chip-val">
                {[m.navigateur_resume, m.systeme_resume].filter(Boolean).join(" · ") || "—"}
              </span>
            </div>
          </div>
          <div className="ims-conn-chip">
            <Wifi size={14} aria-hidden />
            <div>
              <span className="ims-conn-chip-lbl">Fuseau & langues</span>
              <span className="ims-conn-chip-val">
                {[m.timezone, m.languages].filter(Boolean).join(" · ") || "—"}
              </span>
            </div>
          </div>
        </div>
        <p className="ims-conn-footnote">
          La localisation est déduite de l&apos;adresse IP ou du fuseau du poste ; elle peut être imprécise
          (VPN, entreprise). L&apos;adresse MAC de la machine n&apos;est pas disponible dans un navigateur web.
        </p>
      </div>
    );
  }

  return (
    <div className="ind-details-grid ims-conn-full">
      {rows.map((row) => (
        <div
          key={row.rawKey}
          className={`ind-detail-item${row.isLong ? " ind-field-full" : ""}`}
        >
          <label>{row.label}</label>
          <div className={`ind-detail-value${row.isLong ? " ind-detail-value--pre" : ""}`}>
            {row.value}
          </div>
        </div>
      ))}
    </div>
  );
}
