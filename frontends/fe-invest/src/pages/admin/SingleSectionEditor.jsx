import { useCallback, useEffect, useState } from "react";
import { Save, Eye } from "lucide-react";
import { apiFetch } from "../../admin/api";
import { adminToastError, adminToastSuccess } from "../../admin/notify";

let lookupsCache = null;

async function loadLookups() {
  if (lookupsCache) return lookupsCache;
  lookupsCache = await apiFetch("/admin/donnees/lookups");
  return lookupsCache;
}

/**
 * Singleton section editor: one record max, form always visible, live preview, auto-published.
 */
export default function SingleSectionEditor({
  title,
  description,
  endpoint,
  pageType,
  fields = [],
  icon: Icon = null,
  accentColor = "#00402f",
  accentSoft = "#ecfdf5",
  emptyItem = () => ({}),
  PreviewComponent = null,
  previewProps = (form) => ({ form }),
}) {
  const [lookups, setLookups] = useState(lookupsCache || {});
  const [recordId, setRecordId] = useState(null);
  const [form, setForm] = useState(emptyItem());
  const [savedForm, setSavedForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`/admin/donnees/${endpoint}`);
      const list = Array.isArray(data) ? data : [];
      const match = pageType ? list.filter((item) => item.pageType === pageType) : list;
      const item = match[0] || null;
      if (item) {
        setRecordId(item.id);
        setForm({ ...item });
        setSavedForm({ ...item });
      } else {
        const base = { ...emptyItem(), published: true };
        if (pageType) base.pageType = pageType;
        setRecordId(null);
        setForm(base);
        setSavedForm(null);
      }
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setLoading(false);
    }
  }, [endpoint, pageType, emptyItem]);

  useEffect(() => {
    void loadLookups().then(setLookups).catch(() => {});
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const onChange = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const isDirty = savedForm
    ? JSON.stringify(form) !== JSON.stringify(savedForm)
    : Object.values(form).some((v) => v != null && v !== "" && v !== true);

  const save = async () => {
    setSaving(true);
    setError("");
    const payload = { ...form, published: true };
    if (pageType) payload.pageType = pageType;
    try {
      let saved;
      if (recordId) {
        saved = await apiFetch(`/admin/donnees/${endpoint}/${recordId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        saved = await apiFetch(`/admin/donnees/${endpoint}`, {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setRecordId(saved.id);
      setForm({ ...saved });
      setSavedForm({ ...saved });
      adminToastSuccess("Contenu enregistré et publié sur le portail public.");
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setSaving(false);
    }
  };

  const renderField = (f) => {
    if (f.type === "section") {
      return (
        <div key={f.key} className="ind-section-head">
          <div className="ind-section-title">{f.label}</div>
        </div>
      );
    }
    if (f.type === "select") {
      const options = lookups[f.lookup] || [];
      return (
        <label key={f.key} className="ind-field">
          <span>{f.label}</span>
          <select value={form[f.key] ?? ""} onChange={(e) => onChange(f.key, e.target.value)}>
            <option value="">—</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      );
    }
    return (
      <label key={f.key} className={`ind-field ${f.type === "textarea" ? "ind-field-full" : ""}`}>
        <span>{f.label}</span>
        {f.type === "textarea" ? (
          <textarea
            rows={f.rows || 3}
            value={form[f.key] ?? ""}
            onChange={(e) => onChange(f.key, e.target.value)}
          />
        ) : f.type === "checkbox" ? (
          <input
            type="checkbox"
            checked={Boolean(form[f.key])}
            onChange={(e) => onChange(f.key, e.target.checked)}
          />
        ) : (
          <input
            type={f.type || "text"}
            value={form[f.key] ?? ""}
            onChange={(e) => onChange(f.key, e.target.value)}
          />
        )}
      </label>
    );
  };

  const visibleFields = fields.filter((f) => f.key !== "published" && f.key !== "pageType");

  return (
    <div className="p1l-page">
      <header className="p1l-header">
        <div className="p1l-header-left">
          {Icon ? (
            <div className="p1l-icon-box" style={{ background: accentSoft, color: accentColor }}>
              <Icon size={26} strokeWidth={2} />
            </div>
          ) : null}
          <div>
            <h1 className="p1l-title">{title}</h1>
            {description ? <p className="p1l-subtitle">{description}</p> : null}
          </div>
        </div>
      </header>

      {error ? <div className="cms-alert cms-alert--error">{error}</div> : null}

      {loading ? (
        <p className="cms-singleton-loading">Chargement…</p>
      ) : (
        <div className="cms-singleton-layout">
          <div className="ind-card cms-singleton-form">
            <div className="ind-header">
              <h2 className="ind-title">Contenu</h2>
              <span className="cms-singleton-status">
                {recordId ? "Modification" : "Première configuration"}
                {isDirty ? " · modifications non enregistrées" : " · à jour"}
              </span>
            </div>
            <div className="ind-form-grid">{visibleFields.map(renderField)}</div>
            <div className="cms-form-actions cms-singleton-actions">
              <span className="cms-auto-publish-note">
                Publication automatique à l&apos;enregistrement
              </span>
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

          {PreviewComponent ? (
            <div className="ind-card cms-singleton-preview-panel">
              <div className="ind-header">
                <h2 className="ind-title">
                  <Eye size={18} style={{ verticalAlign: "middle", marginRight: 8 }} />
                  Aperçu en direct
                </h2>
              </div>
              <PreviewComponent {...previewProps(form)} />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
