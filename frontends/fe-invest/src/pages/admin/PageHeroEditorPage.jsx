import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Save } from "lucide-react";
import { apiFetch } from "../../admin/api";
import { clearPortailClientCaches } from "../../api/contentApi";
import { adminToastError } from "../../admin/notify";
import "../../styles/admin-entity.css";

export function countStatRows(item, maxStats) {
  if (!item || maxStats <= 0) return 0;
  let n = 0;
  for (let i = 1; i <= maxStats; i++) {
    if ((item[`label${i}`] || "").trim() || (item[`value${i}`] || "").trim()) n = i;
  }
  return Math.max(0, n);
}

export function emptyHeroForm(pageType, maxStats, { includeAccent = false, accentKey = "label1" } = {}) {
  const base = {
    title: "",
    subtitle: "",
    description: "",
    pageType,
    published: true,
  };
  for (let i = 1; i <= maxStats; i++) {
    base[`label${i}`] = "";
    base[`value${i}`] = "";
  }
  if (includeAccent && accentKey) {
    base[accentKey] = base[accentKey] ?? "";
  }
  return base;
}

export function buildKickerPreview(form, { maxStats = 0, accentKey = null } = {}) {
  const cards = [];
  for (let i = 1; i <= maxStats; i++) {
    const label = (form[`label${i}`] || "").trim();
    const value = (form[`value${i}`] || "").trim();
    if (label || value) cards.push({ id: `s${i + 1}`, label, value });
  }
  const accent = accentKey ? (form[accentKey] || "").trim() : "";
  return {
    kicker: (form.subtitle || "").trim(),
    title: (form.title || "").trim(),
    accent,
    description: (form.description || "").trim(),
    cards,
  };
}

export function buildSimplePreview(form) {
  return {
    title: (form.title || "").trim(),
    description: (form.description || "").trim(),
  };
}

/**
 * Configurable singleton hero CMS editor (form + live preview).
 */
export default function PageHeroEditorPage({
  pageType,
  headerTitle,
  headerDescription,
  Icon,
  PreviewComponent,
  toPreviewData,
  maxStats = 0,
  showKicker = false,
  kickerLabel = "Accroche",
  showAccent = false,
  accentLabel = "Mot en couleur (titre)",
  accentKey = "label1",
  placeholders = {},
  previewFrameClass = "",
}) {
  const includeAccent = showAccent;
  const makeEmpty = useCallback(
    () => emptyHeroForm(pageType, maxStats, { includeAccent, accentKey }),
    [pageType, maxStats, includeAccent, accentKey],
  );

  const [recordId, setRecordId] = useState(null);
  const [form, setForm] = useState(() => makeEmpty());
  const [savedForm, setSavedForm] = useState(null);
  const [statRows, setStatRows] = useState(maxStats > 0 ? 1 : 0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/donnees/sections-page");
      const list = Array.isArray(data) ? data : [];
      const item = list.find((x) => x.pageType === pageType) || null;
      if (item) {
        setRecordId(item.id);
        const merged = { ...makeEmpty(), ...item };
        setForm(merged);
        setSavedForm(merged);
        setStatRows(Math.max(maxStats > 0 ? 1 : 0, countStatRows(item, maxStats)));
      } else {
        setRecordId(null);
        const base = makeEmpty();
        setForm(base);
        setSavedForm(null);
        setStatRows(maxStats > 0 ? 1 : 0);
      }
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setLoading(false);
    }
  }, [makeEmpty, maxStats, pageType]);

  useEffect(() => {
    void load();
  }, [load]);

  const onChange = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const addStatRow = () => {
    if (maxStats <= 0 || statRows >= maxStats) return;
    setStatRows((n) => n + 1);
  };

  const removeStatRow = (index) => {
    if (statRows <= 1) return;
    setForm((f) => {
      const next = { ...f };
      for (let i = index; i < statRows; i++) {
        const ni = i + 1;
        next[`label${i}`] = ni <= maxStats ? f[`label${ni}`] || "" : "";
        next[`value${i}`] = ni <= maxStats ? f[`value${ni}`] || "" : "";
      }
      next[`label${statRows}`] = "";
      next[`value${statRows}`] = "";
      return next;
    });
    setStatRows((n) => n - 1);
  };

  const isDirty = useMemo(() => {
    if (!savedForm) {
      return Object.entries(form).some(
        ([k, v]) => !["pageType", "published"].includes(k) && v != null && String(v).trim() !== "",
      );
    }
    return JSON.stringify(form) !== JSON.stringify(savedForm);
  }, [form, savedForm]);

  const previewData = useMemo(() => toPreviewData(form), [form, toPreviewData]);

  const save = async () => {
    setSaving(true);
    setError("");
    const payload = { ...form, published: true, pageType };
    if (maxStats > 0) {
      for (let i = statRows + 1; i <= maxStats; i++) {
        payload[`label${i}`] = "";
        payload[`value${i}`] = "";
      }
    }
    try {
      const saved = recordId
        ? await apiFetch(`/admin/donnees/sections-page/${recordId}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
        : await apiFetch("/admin/donnees/sections-page", {
            method: "POST",
            body: JSON.stringify(payload),
          });
      setRecordId(saved.id);
      const merged = { ...makeEmpty(), ...saved };
      setForm(merged);
      setSavedForm(merged);
      setStatRows(Math.max(maxStats > 0 ? 1 : 0, countStatRows(merged, maxStats)));
      clearPortailClientCaches();
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p1l-page cms-hero-editor-page">
      <header className="p1l-header">
        <div className="p1l-header-left">
          <div className="p1l-icon-box" style={{ background: "#ecfdf5", color: "#00402f" }}>
            <Icon size={26} strokeWidth={2} />
          </div>
          <div>
            <h1 className="p1l-title">{headerTitle}</h1>
            <p className="p1l-subtitle">
              {recordId ? headerDescription.edit : headerDescription.create}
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
              <h2 className="ind-title">{recordId ? "Modifier le contenu" : "Créer le contenu"}</h2>
              {isDirty ? (
                <span className="cms-singleton-status">Modifications non enregistrées</span>
              ) : (
                <span className="cms-singleton-status cms-singleton-status--ok">À jour</span>
              )}
            </div>

            <div className="ind-form-grid">
              {showKicker ? (
                <label className="ind-field ind-field-full">
                  <span>{kickerLabel}</span>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => onChange("subtitle", e.target.value)}
                    placeholder={placeholders.kicker || ""}
                  />
                </label>
              ) : null}
              <label className="ind-field ind-field-full">
                <span>Titre</span>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => onChange("title", e.target.value)}
                  placeholder={placeholders.title || ""}
                />
              </label>
              {showAccent ? (
                <label className="ind-field ind-field-full">
                  <span>{accentLabel}</span>
                  <input
                    type="text"
                    value={form[accentKey] ?? ""}
                    onChange={(e) => onChange(accentKey, e.target.value)}
                    placeholder={placeholders.accent || ""}
                  />
                </label>
              ) : null}
              <label className="ind-field ind-field-full">
                <span>Description</span>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => onChange("description", e.target.value)}
                  placeholder={placeholders.description || ""}
                />
              </label>

              {maxStats > 0 ? (
                <>
                  <div className="ind-section-head ind-field-full">
                    <div className="ind-section-title">Statistiques / cartes</div>
                  </div>
                  {Array.from({ length: statRows }, (_, idx) => {
                    const i = idx + 1;
                    return (
                      <div key={i} className="cms-stat-row ind-field-full">
                        <label className="ind-field">
                          <span>Label {i}</span>
                          <input
                            type="text"
                            value={form[`label${i}`] ?? ""}
                            onChange={(e) => onChange(`label${i}`, e.target.value)}
                          />
                        </label>
                        <label className="ind-field">
                          <span>Valeur {i}</span>
                          <input
                            type="text"
                            value={form[`value${i}`] ?? ""}
                            onChange={(e) => onChange(`value${i}`, e.target.value)}
                          />
                        </label>
                        {statRows > 1 ? (
                          <button
                            type="button"
                            className="cms-stat-row-remove p1l-iconbtn is-danger"
                            onClick={() => removeStatRow(i)}
                            title="Retirer cette statistique"
                            aria-label={`Retirer statistique ${i}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        ) : null}
                      </div>
                    );
                  })}
                  {statRows < maxStats ? (
                    <div className="ind-field-full">
                      <button type="button" className="p1l-btn p1l-btn-ghost cms-stat-add-btn" onClick={addStatRow}>
                        <Plus size={14} /> Ajouter une statistique
                      </button>
                    </div>
                  ) : null}
                </>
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
            <p className="cms-hero-preview-column-label">Aperçu — rendu public</p>
            <div className={`cms-hero-preview-frame${previewFrameClass ? ` ${previewFrameClass}` : ""}`}>
              <PreviewComponent previewMode previewData={previewData} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
