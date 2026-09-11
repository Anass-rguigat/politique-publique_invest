import { FileText, Link2, Plus, Trash2 } from "lucide-react";
import ObsIconPicker from "./ObsIconPicker";
import { emptyPolicyDocument } from "../../../ims/observatoire/chartCatalog";
import { imsError } from "../../../ims/notify";
import "./obsFormEditors.css";

function docSourceType(doc) {
  return doc?.source_type === "pdf" ? "pdf" : "link";
}

export default function ObsPolicyDocumentsEditor({
  items,
  onChange,
  title = "Documents et URL",
  embedded = false,
  readOnly = false,
}) {
  const list = items?.length ? items : [emptyPolicyDocument()];

  const update = (index, patch) => {
    if (readOnly) return;
    const next = [...list];
    const row = { ...next[index], ...patch };
    if (patch.source_type === "link") {
      row.file_path = "";
      row.file_name = "";
      row._pendingFile = undefined;
      if (row.icon_key === "picture_as_pdf") row.icon_key = "description";
    }
    if (patch.source_type === "pdf") {
      row.url = "";
      if (!row.icon_key || row.icon_key === "description") row.icon_key = "picture_as_pdf";
    }
    next[index] = row;
    onChange(next);
  };

  const onFileSelected = (index, file) => {
    if (readOnly || !file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      imsError(new Error("Le fichier document doit être un PDF."));
      return;
    }
    update(index, {
      source_type: "pdf",
      file_path: "",
      file_name: file.name,
      url: "",
      _pendingFile: file,
      icon_key: list[index]?.icon_key || "picture_as_pdf",
    });
  };

  return (
    <div className="obs-form-editor obs-kpi-repeater">
      <header className="obs-form-editor__head">
        <h3 className="obs-form-editor__title">{title}</h3>
        <p className="obs-form-editor__lead">
          {embedded
            ? "Chaque entrée est un document (fichier) ou une URL, enregistrée avec l’indicateur."
            : "Comme les KPI et les graphiques : créez les documents et URL ici, puis modifiez-les dans la fiche indicateur."}
        </p>
      </header>

      <div className="obs-form-editor__cards">
        {list.map((doc, i) => {
          const sourceType = docSourceType(doc);
          return (
            <article key={doc.id ?? `doc-${i}`} className="obs-form-card">
              <div className="obs-form-card__toolbar">
                <span className="obs-form-card__badge">
                  <span className="obs-form-card__badge-dot" aria-hidden />
                  {sourceType === "pdf" ? "Document" : "URL"} {i + 1}
                </span>
                <button
                  type="button"
                  className="obs-form-card__delete"
                  onClick={() => onChange(list.filter((_, j) => j !== i))}
                  disabled={readOnly || list.length <= 1}
                  aria-label={`Supprimer l'entrée ${i + 1}`}
                >
                  <Trash2 size={14} />
                  Supprimer
                </button>
              </div>

              <div className="obs-form-card__body">
                <div className="obs-form-field">
                  <label>Type</label>
                  <div className="obs-form-segment" role="group" aria-label="Type de source">
                    <button
                      type="button"
                      className={`obs-form-segment__btn${sourceType === "pdf" ? " obs-form-segment__btn--active" : ""}`}
                      disabled={readOnly}
                      onClick={() => update(i, { source_type: "pdf" })}
                    >
                      <FileText size={14} /> Document
                    </button>
                    <button
                      type="button"
                      className={`obs-form-segment__btn${sourceType === "link" ? " obs-form-segment__btn--active" : ""}`}
                      disabled={readOnly}
                      onClick={() => update(i, { source_type: "link" })}
                    >
                      <Link2 size={14} /> URL
                    </button>
                  </div>
                </div>

                {sourceType === "link" ? (
                  <div className="obs-form-field">
                    <label htmlFor={`doc-url-${i}`}>URL</label>
                    <input
                      id={`doc-url-${i}`}
                      type="url"
                      value={doc.url || ""}
                      disabled={readOnly}
                      onChange={(e) => update(i, { url: e.target.value })}
                      placeholder="https://www.exemple.gov.ma/…"
                    />
                  </div>
                ) : (
                  <div className="obs-form-field">
                    <label htmlFor={`doc-file-${i}`}>Fichier document</label>
                    <input
                      id={`doc-file-${i}`}
                      type="file"
                      accept="application/pdf,.pdf"
                      disabled={readOnly}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onFileSelected(i, f);
                        e.target.value = "";
                      }}
                    />
                    {doc.file_name ? (
                      <p className="obs-form-editor__lead" style={{ marginTop: 8 }}>
                        {doc._pendingFile
                          ? `Fichier sélectionné : ${doc.file_name} (enregistré avec l’indicateur)`
                          : `Fichier actuel : ${doc.file_name}`}
                      </p>
                    ) : null}
                  </div>
                )}

                <div className="obs-form-grid-2">
                  <div className="obs-form-field">
                    <label htmlFor={`doc-title-${i}`}>Titre</label>
                    <input
                      id={`doc-title-${i}`}
                      value={doc.title || ""}
                      disabled={readOnly}
                      onChange={(e) => update(i, { title: e.target.value })}
                      placeholder="ex. Plan national de l'eau"
                    />
                  </div>
                  <div className="obs-form-field">
                    <label htmlFor={`doc-type-${i}`}>Type (badge)</label>
                    <input
                      id={`doc-type-${i}`}
                      value={doc.type_label || ""}
                      disabled={readOnly}
                      onChange={(e) => update(i, { type_label: e.target.value })}
                      placeholder="Plan, Loi, Rapport…"
                    />
                  </div>
                </div>

                <div className="obs-form-field">
                  <label htmlFor={`doc-sub-${i}`}>Sous-titre</label>
                  <input
                    id={`doc-sub-${i}`}
                    value={doc.subtitle || ""}
                    disabled={readOnly}
                    onChange={(e) => update(i, { subtitle: e.target.value })}
                    placeholder="Courte description"
                  />
                </div>

                <hr className="obs-form-divider" />

                <ObsIconPicker
                  label="Icône"
                  value={doc.icon_key || (sourceType === "pdf" ? "picture_as_pdf" : "description")}
                  defaultIcon={sourceType === "pdf" ? "picture_as_pdf" : "description"}
                  onChange={(icon_key) => update(i, { icon_key })}
                />
              </div>
            </article>
          );
        })}
      </div>

      {!readOnly ? (
        <div className="obs-form-editor__add">
          <button
            type="button"
            className="ind-btn ind-btn-ghost"
            onClick={() => onChange([...list, emptyPolicyDocument()])}
          >
            <Plus size={16} /> Ajouter un document ou une URL
          </button>
        </div>
      ) : null}
    </div>
  );
}
