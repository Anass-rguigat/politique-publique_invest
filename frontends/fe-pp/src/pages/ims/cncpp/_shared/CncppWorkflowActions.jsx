import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

/**
 * Actions validateur (accepter / rejeter + motif) et publication admin (INT/PP/RSK).
 * @param {Array<{id:string,label:string}>|null} rejectionPartsOptions — ex. VCD : champ / gouvernance
 */
export default function CncppWorkflowActions({
  canDecide,
  canPublish,
  status,
  saving = false,
  onDecide,
  onPublish,
  rejectionPartsOptions = null,
}) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectDraft, setRejectDraft] = useState("");
  const [rejectParts, setRejectParts] = useState([]);

  if (!canDecide && !canPublish) return null;

  const needsParts = Array.isArray(rejectionPartsOptions) && rejectionPartsOptions.length > 0;
  const partsOk = !needsParts || rejectParts.length > 0;

  const togglePart = (id) => {
    setRejectParts((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const decide = async (nextStatus) => {
    if (nextStatus === "rejected" && (!rejectDraft.trim() || !partsOk)) return;
    await onDecide(
      nextStatus,
      nextStatus === "rejected" ? rejectDraft.trim() : undefined,
      nextStatus === "rejected" && needsParts ? rejectParts : undefined
    );
    setShowRejectForm(false);
    setRejectDraft("");
    setRejectParts([]);
  };

  return (
    <>
      {canDecide ? (
        <>
          <button
            type="button"
            className="ind-btn ind-btn-ok"
            disabled={saving || showRejectForm}
            onClick={() => decide("validated")}
          >
            <CheckCircle2 size={16} strokeWidth={2.2} /> Accepter
          </button>
          <button
            type="button"
            className="ind-btn ind-btn-no"
            disabled={saving}
            onClick={() => setShowRejectForm((v) => !v)}
          >
            <XCircle size={16} strokeWidth={2.2} /> Rejeter
          </button>
        </>
      ) : null}

      {canPublish ? (
        <label
          className="ind-btn ind-btn-ghost"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            cursor: saving ? "not-allowed" : "pointer",
            userSelect: "none",
          }}
          title="Afficher ou retirer cet outil sur la plateforme publique. Une saisie publiée n'est plus modifiable : décochez pour dépublier avant toute correction."
        >
          <input
            type="checkbox"
            checked={status === "published"}
            disabled={saving}
            onChange={(e) => onPublish(e.target.checked)}
          />
          Publier sur les outils publics
        </label>
      ) : null}

      {canDecide && showRejectForm ? (
        <div
          style={{
            display: "grid",
            gap: 8,
            width: "min(480px, 100%)",
            flex: "1 1 100%",
            padding: 12,
            borderRadius: 10,
            border: "1px solid #fecaca",
            background: "#fff1f2",
          }}
        >
          {needsParts ? (
            <fieldset style={{ border: 0, margin: 0, padding: 0 }}>
              <legend style={{ fontSize: 13, fontWeight: 600, color: "#991b1b", marginBottom: 6 }}>
                Partie(s) rejetée(s)
              </legend>
              <div style={{ display: "grid", gap: 6 }}>
                {rejectionPartsOptions.map((opt) => (
                  <label
                    key={opt.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 13,
                      color: "#7f1d1d",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={rejectParts.includes(opt.id)}
                      onChange={() => togglePart(opt.id)}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}
          <label htmlFor="cncpp-reject-reason" style={{ fontSize: 13, fontWeight: 600, color: "#991b1b" }}>
            Motif du rejet
          </label>
          <textarea
            id="cncpp-reject-reason"
            rows={3}
            value={rejectDraft}
            onChange={(e) => setRejectDraft(e.target.value)}
            placeholder="Expliquez les corrections attendues…"
            style={{
              width: "100%",
              padding: "8px 10px",
              border: "1px solid #fca5a5",
              borderRadius: 8,
              font: "inherit",
              resize: "vertical",
            }}
          />
          <button
            type="button"
            className="ind-btn ind-btn-no"
            disabled={saving || !rejectDraft.trim() || !partsOk}
            onClick={() => decide("rejected")}
          >
            Continuer — confirmer le rejet
          </button>
        </div>
      ) : null}
    </>
  );
}

export function CncppRejectionBanner({ reason, canEdit, rejectionParts = null, rejectionPartsPending = null }) {
  if (!reason && !(rejectionParts && rejectionParts.length)) return null;
  const partsLabel =
    Array.isArray(rejectionParts) && rejectionParts.length
      ? rejectionParts
          .map((p) =>
            p === "champ"
              ? "champ d'application"
              : p === "gouvernance"
                ? "mise en œuvre et gouvernance"
                : p
          )
          .join(" + ")
      : null;
  const pendingLabel =
    Array.isArray(rejectionPartsPending) && rejectionPartsPending.length
      ? rejectionPartsPending
          .map((p) =>
            p === "champ"
              ? "champ d'application"
              : p === "gouvernance"
                ? "mise en œuvre et gouvernance"
                : p
          )
          .join(" + ")
      : null;
  return (
    <div
      role="status"
      style={{
        display: "grid",
        gap: 8,
        padding: "14px 16px",
        marginBottom: 12,
        borderRadius: 12,
        border: "1px solid #fecaca",
        background: "#fff1f2",
        color: "#991b1b",
      }}
    >
      <p style={{ margin: 0, fontWeight: 700 }}>Votre saisie a été rejetée</p>
      {partsLabel ? (
        <p style={{ margin: 0, fontSize: 14 }}>
          <strong>Partie(s) à corriger :</strong> {partsLabel}
        </p>
      ) : null}
      {reason ? (
        <p style={{ margin: 0, fontSize: 14 }}>
          <strong>Motif du rejet :</strong> {reason}
        </p>
      ) : null}
      {pendingLabel ? (
        <p style={{ margin: 0, fontSize: 13 }}>
          Encore à enregistrer avant renvoi au validateur : <strong>{pendingLabel}</strong>
        </p>
      ) : null}
      {canEdit ? (
        <p style={{ margin: 0, fontSize: 13, opacity: 0.9 }}>
          Corrigez uniquement la ou les parties rejetées, enregistrez chaque partie concernée, puis la
          fiche sera renvoyée au validateur.
        </p>
      ) : null}
    </div>
  );
}
