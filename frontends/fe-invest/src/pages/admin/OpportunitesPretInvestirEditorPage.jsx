import { useCallback, useEffect, useMemo, useState } from "react";
import { Target, Plus, Trash2, Save } from "lucide-react";
import { apiFetch } from "../../admin/api";
import { adminToastError } from "../../admin/notify";
import { PretInvest } from "../../features/opportunities/components/PretInvest";
import DesktopPreviewFrame from "./DesktopPreviewFrame";
import "../../styles/admin-entity.css";

const PAGE_TYPE = "PRET_INVESTIR";
const MAX_ITEMS = 5;

function emptyRow() {
  return { id: null, title: "", description: "" };
}

function recordsToRows(list) {
  const items = (list || [])
    .filter((x) => x.pageType === PAGE_TYPE)
    .sort((a, b) => String(a.id).localeCompare(String(b.id)));
  if (!items.length) return [emptyRow()];
  return items.map((item) => ({
    id: item.id,
    title: item.title || "",
    description: item.description || "",
  }));
}

function rowsToPreview(rows) {
  return rows
    .filter((r) => (r.title || "").trim() || (r.description || "").trim())
    .map((r, i) => ({
      id: r.id || `preview-${i}`,
      title: (r.title || "").trim(),
      description: (r.description || "").trim(),
    }));
}

function rowsSnapshot(rows) {
  return rows.map((r) => ({
    id: r.id,
    title: (r.title || "").trim(),
    description: (r.description || "").trim(),
  }));
}

export default function OpportunitesPretInvestirEditorPage() {
  const [rows, setRows] = useState([emptyRow()]);
  const [savedRows, setSavedRows] = useState(null);
  const [rowCount, setRowCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/donnees/sections-page");
      const list = Array.isArray(data) ? data : [];
      const next = recordsToRows(list).slice(0, MAX_ITEMS);
      setRows(next.length ? next : [emptyRow()]);
      setSavedRows(rowsSnapshot(next.length ? next : [emptyRow()]));
      setRowCount(Math.max(1, Math.min(MAX_ITEMS, next.length || 1)));
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onRowChange = (index, key, value) => {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const addRow = () => {
    if (rowCount >= MAX_ITEMS) return;
    setRows((prev) => [...prev, emptyRow()]);
    setRowCount((n) => n + 1);
  };

  const removeRow = (index) => {
    if (rowCount <= 1) return;
    setRows((prev) => prev.filter((_, i) => i !== index));
    setRowCount((n) => n - 1);
  };

  const visibleRows = useMemo(() => rows.slice(0, rowCount), [rows, rowCount]);

  const isDirty = useMemo(() => {
    if (!savedRows) {
      return visibleRows.some(
        (r) => (r.title || "").trim() !== "" || (r.description || "").trim() !== "",
      );
    }
    return JSON.stringify(rowsSnapshot(visibleRows)) !== JSON.stringify(savedRows);
  }, [visibleRows, savedRows]);

  const previewData = useMemo(() => rowsToPreview(visibleRows), [visibleRows]);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const toSave = visibleRows.filter(
        (r) => (r.title || "").trim() || (r.description || "").trim(),
      );
      const savedIds = [];

      for (const row of toSave) {
        const payload = {
          title: (row.title || "").trim(),
          description: (row.description || "").trim(),
          pageType: PAGE_TYPE,
          published: true,
        };
        const saved = row.id
          ? await apiFetch(`/admin/donnees/sections-page/${row.id}`, {
              method: "PUT",
              body: JSON.stringify(payload),
            })
          : await apiFetch("/admin/donnees/sections-page", {
              method: "POST",
              body: JSON.stringify(payload),
            });
        savedIds.push(saved.id);
      }

      const previousIds = (savedRows || []).map((r) => r.id).filter(Boolean);
      const freshList = await apiFetch("/admin/donnees/sections-page");
      const allPretIds = (Array.isArray(freshList) ? freshList : [])
        .filter((x) => x.pageType === PAGE_TYPE)
        .map((x) => x.id);
      const idsToDrop = [...new Set([...previousIds, ...allPretIds])].filter((id) => !savedIds.includes(id));
      for (const id of idsToDrop) {
        await apiFetch(`/admin/donnees/sections-page/${id}`, { method: "DELETE" });
      }

      const data = freshList;
      const list = Array.isArray(data) ? data : [];
      const next = recordsToRows(list).slice(0, MAX_ITEMS);
      setRows(next.length ? next : [emptyRow()]);
      setSavedRows(rowsSnapshot(next.length ? next : [emptyRow()]));
      setRowCount(Math.max(1, Math.min(MAX_ITEMS, next.length || 1)));
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setSaving(false);
    }
  };

  const hasContent = savedRows?.some(
    (r) => (r.title || "").trim() || (r.description || "").trim(),
  );

  return (
    <div className="p1l-page cms-hero-editor-page">
      <header className="p1l-header">
        <div className="p1l-header-left">
          <div className="p1l-icon-box" style={{ background: "#ecfdf5", color: "#00402f" }}>
            <Target size={26} strokeWidth={2} />
          </div>
          <div>
            <h1 className="p1l-title">Opportunités — Prêt à investir au Maroc</h1>
            <p className="p1l-subtitle">
              {hasContent
                ? "Modifiez les étapes du parcours investisseur et vérifiez l'aperçu avant publication."
                : "Configurez la section « Prêt à investir au Maroc »."}
            </p>
          </div>
        </div>
      </header>

      {error ? <div className="cms-alert cms-alert--error">{error}</div> : null}

      {loading ? (
        <p className="cms-singleton-loading">Chargement…</p>
      ) : (
        <div className="cms-singleton-layout cms-hero-editor-layout">
          <div className="ind-card cms-singleton-form">
            <div className="ind-header">
              <h2 className="ind-title">{hasContent ? "Modifier le contenu" : "Créer le contenu"}</h2>
              {isDirty ? (
                <span className="cms-singleton-status">Modifications non enregistrées</span>
              ) : (
                <span className="cms-singleton-status cms-singleton-status--ok">À jour</span>
              )}
            </div>

            <div className="ind-form-grid">
              {visibleRows.map((row, idx) => {
                const i = idx + 1;
                return (
                  <div key={row.id || `row-${idx}`} className="cms-destination-block ind-field-full">
                    <div className="ind-section-head">
                      <div className="ind-section-title">Étape {i}</div>
                      {rowCount > 1 ? (
                        <button
                          type="button"
                          className="cms-stat-row-remove p1l-iconbtn is-danger"
                          onClick={() => removeRow(idx)}
                          title="Retirer cette étape"
                          aria-label={`Retirer étape ${i}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : null}
                    </div>
                    <label className="ind-field ind-field-full">
                      <span>Titre</span>
                      <input
                        type="text"
                        value={row.title}
                        onChange={(e) => onRowChange(idx, "title", e.target.value)}
                        placeholder="Titre de l'étape"
                      />
                    </label>
                    <label className="ind-field ind-field-full">
                      <span>Description</span>
                      <textarea
                        rows={4}
                        value={row.description}
                        onChange={(e) => onRowChange(idx, "description", e.target.value)}
                        placeholder="Texte affiché lors de la sélection de l'étape"
                      />
                    </label>
                  </div>
                );
              })}

              {rowCount < MAX_ITEMS ? (
                <div className="ind-field-full">
                  <button type="button" className="p1l-btn p1l-btn-ghost cms-stat-add-btn" onClick={addRow}>
                    <Plus size={14} /> Ajouter une étape
                  </button>
                </div>
              ) : null}
            </div>

            <div className="cms-form-actions cms-singleton-actions">
              <span className="cms-auto-publish-note">Publication automatique à l&apos;enregistrement</span>
              <button
                type="button"
                className="p1l-btn p1l-btn-primary"
                onClick={save}
                disabled={saving || !isDirty}
              >
                <Save size={14} />
                {saving ? "Enregistrement…" : "Enregistrer et publier"}
              </button>
            </div>
          </div>

          <div className="cms-hero-preview-column">
            <p className="cms-hero-preview-column-label">Aperçu — rendu desktop (réduit)</p>
            <div className="cms-hero-preview-frame cms-hero-preview-frame--desktop-fit">
              <DesktopPreviewFrame>
                <PretInvest previewMode previewData={previewData} />
              </DesktopPreviewFrame>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
