import { useMemo } from "react";
import { Home, Plus, Trash2, Save } from "lucide-react";
import NewsInsightsSection from "../../features/home/components/NewsInsightsSection";
import ImageField from "./ImageField";
import { mediaUrl } from "../../admin/media";
import { useLandingCardsEditor } from "./landingCardsEditorShared";
import "../../styles/admin-entity.css";

const PAGE_TYPE = "EVENEMENTS_LANDING";

function emptyRow() {
  return { id: null, title: "", description: "", eventDate: "", linkUri: "", fichierImage: "", imageUrl: "" };
}

function recordToRow(item) {
  const path = item.fichierImage || item.imageUrl || "";
  return {
    id: item.id,
    title: item.title || "",
    description: item.description || "",
    eventDate: item.eventDate || "",
    linkUri: item.linkUri || "",
    fichierImage: path,
    imageUrl: path ? mediaUrl(path) : "",
  };
}

function rowSnapshot(rows) {
  return rows.map((r) => ({
    id: r.id,
    title: (r.title || "").trim(),
    description: (r.description || "").trim(),
    eventDate: (r.eventDate || "").trim(),
    linkUri: (r.linkUri || "").trim(),
    fichierImage: (r.fichierImage || "").trim(),
  }));
}

function isRowFilled(r) {
  return (
    (r.title || "").trim() !== ""
    || (r.description || "").trim() !== ""
    || (r.eventDate || "").trim() !== ""
    || (r.linkUri || "").trim() !== ""
    || (r.fichierImage || "").trim() !== ""
    || (r.imageUrl || "").trim() !== ""
  );
}

function rowToPayload(row) {
  return {
    title: (row.title || "").trim(),
    description: (row.description || "").trim(),
    eventDate: (row.eventDate || "").trim(),
    linkUri: (row.linkUri || "").trim(),
    fichierImage: (row.fichierImage || "").trim(),
    pageType: PAGE_TYPE,
    published: true,
  };
}

function rowsToPreview(rows) {
  return rows
    .filter(isRowFilled)
    .map((r, i) => ({
      id: r.id || `preview-${i}`,
      title: (r.title || "").trim(),
      description: (r.description || "").trim(),
      date: (r.eventDate || "").trim(),
      linkUrl: (r.linkUri || "").trim(),
      imageUrl: r.imageUrl ? mediaUrl(r.imageUrl) : "",
    }));
}

export default function LandingEvenementsEditorPage() {
  const editor = useLandingCardsEditor({
    pageType: PAGE_TYPE,
    emptyRow,
    recordToRow,
    rowSnapshot,
    rowToPayload,
    isRowFilled,
  });

  const previewData = useMemo(() => rowsToPreview(editor.visibleRows), [editor.visibleRows]);

  return (
    <div className="p1l-page cms-hero-editor-page">
      <header className="p1l-header">
        <div className="p1l-header-left">
          <div className="p1l-icon-box" style={{ background: "#ecfdf5", color: "#00402f" }}>
            <Home size={26} strokeWidth={2} />
          </div>
          <div>
            <h1 className="p1l-title">Accueil — Événements</h1>
            <p className="p1l-subtitle">
              {editor.hasContent
                ? "Modifiez les actualités et vérifiez l'aperçu avant publication."
                : "Configurez la section « Événements » de la page d'accueil."}
            </p>
          </div>
        </div>
      </header>

      {editor.error ? <div className="cms-alert cms-alert--error">{editor.error}</div> : null}

      {editor.loading ? (
        <p className="cms-singleton-loading">Chargement…</p>
      ) : (
        <div className="cms-singleton-layout cms-hero-editor-layout">
          <div className="ind-card cms-singleton-form">
            <div className="ind-header">
              <h2 className="ind-title">{editor.hasContent ? "Modifier le contenu" : "Créer le contenu"}</h2>
              {editor.isDirty ? (
                <span className="cms-singleton-status">Modifications non enregistrées</span>
              ) : (
                <span className="cms-singleton-status cms-singleton-status--ok">À jour</span>
              )}
            </div>

            <div className="ind-form-grid">
              {editor.visibleRows.map((row, idx) => {
                const i = idx + 1;
                return (
                  <div key={row.id || `row-${idx}`} className="cms-destination-block ind-field-full">
                    <div className="ind-section-head">
                      <div className="ind-section-title">Événement {i}</div>
                      {editor.rowCount > 1 ? (
                        <button
                          type="button"
                          className="cms-stat-row-remove p1l-iconbtn is-danger"
                          onClick={() => editor.removeRow(idx)}
                          title="Retirer cet événement"
                          aria-label={`Retirer événement ${i}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </div>
                    <ImageField
                      label="Image"
                      value={row.imageUrl}
                      onChange={({ path, url }) => editor.patchRow(idx, { fichierImage: path, imageUrl: url })}
                      disabled={editor.saving}
                    />
                    <label className="ind-field ind-field-full">
                      <span>Titre</span>
                      <input
                        type="text"
                        value={row.title}
                        onChange={(e) => editor.onRowChange(idx, "title", e.target.value)}
                        placeholder="Titre de l'événement"
                      />
                    </label>
                    <label className="ind-field">
                      <span>Date</span>
                      <input
                        type="date"
                        value={row.eventDate ? row.eventDate.slice(0, 10) : ""}
                        onChange={(e) => editor.onRowChange(idx, "eventDate", e.target.value)}
                      />
                    </label>
                    <label className="ind-field ind-field-full">
                      <span>Lien</span>
                      <input
                        type="url"
                        value={row.linkUri}
                        onChange={(e) => editor.onRowChange(idx, "linkUri", e.target.value)}
                        placeholder="https://..."
                      />
                    </label>
                    <label className="ind-field ind-field-full">
                      <span>Description</span>
                      <textarea
                        rows={4}
                        value={row.description}
                        onChange={(e) => editor.onRowChange(idx, "description", e.target.value)}
                        placeholder="Résumé de l'événement"
                      />
                    </label>
                  </div>
                );
              })}

              <div className="ind-field-full">
                <button type="button" className="p1l-btn p1l-btn-ghost cms-stat-add-btn" onClick={editor.addRow}>
                  <Plus size={14} /> Ajouter un événement
                </button>
              </div>
            </div>

            <div className="cms-form-actions cms-singleton-actions">
              <span className="cms-auto-publish-note">Publication automatique à l&apos;enregistrement</span>
              <button
                type="button"
                className="p1l-btn p1l-btn-primary"
                onClick={editor.save}
                disabled={editor.saving || !editor.isDirty}
              >
                <Save size={14} />
                {editor.saving ? "Enregistrement…" : "Enregistrer et publier"}
              </button>
            </div>
          </div>

          <div className="cms-hero-preview-column">
            <p className="cms-hero-preview-column-label">Aperçu — rendu public</p>
            <div className="cms-hero-preview-frame">
              <NewsInsightsSection previewMode previewData={previewData} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
