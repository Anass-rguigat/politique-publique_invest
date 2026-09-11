import ImageField from "../ImageField";

/** Shared create/edit form for fiche secteur / fiche région (hero + 4 stats). */
export default function FicheForm({
  form,
  setForm,
  parentField,
  parentLabel,
  parentOptions,
  parentEmptyLabel,
  busy = false,
  errors = {},
}) {
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="ind-form-grid">
      <label className="ind-field">
        <span className="ind-label">
          Titre <em>*</em>
        </span>
        <input
          className={`ind-input${errors.title ? " ind-input-err" : ""}`}
          value={form.title || ""}
          disabled={busy}
          onChange={(e) => set("title", e.target.value)}
        />
        {errors.title ? <span className="ind-field-err">{errors.title}</span> : null}
      </label>

      <label className="ind-field">
        <span className="ind-label">Slug URL</span>
        <input
          className="ind-input"
          value={form.slug || ""}
          disabled={busy}
          onChange={(e) => set("slug", e.target.value)}
        />
      </label>

      <label className="ind-field ind-field-full">
        <span className="ind-label">
          {parentLabel} <em>*</em>
        </span>
        <select
          className={`ind-input${errors[parentField] ? " ind-input-err" : ""}`}
          value={form[parentField] != null ? String(form[parentField]) : ""}
          disabled={busy}
          onChange={(e) => set(parentField, e.target.value)}
          required
        >
          <option value="" disabled>
            {parentOptions.length
              ? "Choisir…"
              : parentEmptyLabel || "Aucune option disponible"}
          </option>
          {parentOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        {errors[parentField] ? <span className="ind-field-err">{errors[parentField]}</span> : null}
      </label>

      <label className="ind-field ind-field-full">
        <span className="ind-label">Accroche (tagline)</span>
        <input
          className="ind-input"
          value={form.tagline || ""}
          disabled={busy}
          onChange={(e) => set("tagline", e.target.value)}
        />
      </label>

      <label className="ind-field ind-field-full">
        <span className="ind-label">Description</span>
        <textarea
          className="ind-input"
          rows={4}
          value={form.description || ""}
          disabled={busy}
          onChange={(e) => set("description", e.target.value)}
        />
      </label>

      <div className="ind-field-full">
        <ImageField
          label="Image hero"
          value={form.fichierImagePreview || form.fichierImage || ""}
          disabled={busy}
          onChange={({ path, url }) =>
            setForm((f) => ({
              ...f,
              fichierImage: path,
              fichierImagePreview: url || path,
            }))
          }
        />
      </div>

      <div className="ind-section-head ind-field-full">
        <div className="ind-section-title">Statistiques (×4)</div>
      </div>

      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="ind-field-full cms-stat-pair">
          <label className="ind-field">
            <span className="ind-label">Label stat {n}</span>
            <input
              className="ind-input"
              value={form[`statsLabel${n}`] || ""}
              disabled={busy}
              onChange={(e) => set(`statsLabel${n}`, e.target.value)}
            />
          </label>
          <label className="ind-field">
            <span className="ind-label">Valeur stat {n}</span>
            <input
              className="ind-input"
              value={form[`statsValue${n}`] || ""}
              disabled={busy}
              onChange={(e) => set(`statsValue${n}`, e.target.value)}
            />
          </label>
        </div>
      ))}

      <label className="ind-field ind-field-check">
        <input
          type="checkbox"
          checked={Boolean(form.published)}
          disabled={busy}
          onChange={(e) => set("published", e.target.checked)}
        />
        <span>Publié</span>
      </label>
    </div>
  );
}

export function emptyFicheForm(parentField) {
  return {
    title: "",
    slug: "",
    tagline: "",
    description: "",
    fichierImage: "",
    fichierImagePreview: "",
    statsLabel1: "",
    statsValue1: "",
    statsLabel2: "",
    statsValue2: "",
    statsLabel3: "",
    statsValue3: "",
    statsLabel4: "",
    statsValue4: "",
    published: true,
    [parentField]: "",
  };
}

export function recordToFicheForm(row, parentField) {
  return {
    ...emptyFicheForm(parentField),
    ...row,
    [parentField]: row[parentField] != null ? String(row[parentField]) : "",
    fichierImagePreview: row.fichierImage || row.heroImageUrl || "",
    published: row.published !== false,
  };
}

export function ficheFormToPayload(form, parentField) {
  const payload = {
    title: (form.title || "").trim(),
    slug: (form.slug || "").trim(),
    tagline: (form.tagline || "").trim(),
    description: (form.description || "").trim(),
    fichierImage: form.fichierImage || "",
    published: Boolean(form.published),
    [parentField]: form[parentField] || null,
  };
  for (let n = 1; n <= 4; n += 1) {
    payload[`statsLabel${n}`] = (form[`statsLabel${n}`] || "").trim();
    payload[`statsValue${n}`] = (form[`statsValue${n}`] || "").trim();
  }
  return payload;
}

export function validateFicheForm(form, parentField, parentLabel) {
  const errors = {};
  if (!(form.title || "").trim()) errors.title = "Le titre est obligatoire.";
  if (!(form[parentField] || "").trim()) {
    errors[parentField] = `${parentLabel} est obligatoire.`;
  }
  return errors;
}

/** Keep only parents not already linked to another fiche (keepCurrentId stays available on edit). */
export function availableParentOptions(allOptions, fiches, parentField, keepCurrentId = null) {
  const taken = new Set();
  for (const row of fiches || []) {
    const pid = row?.[parentField];
    if (pid == null || pid === "") continue;
    const id = String(pid);
    if (keepCurrentId != null && id === String(keepCurrentId)) continue;
    taken.add(id);
  }
  return (allOptions || []).filter((o) => !taken.has(String(o.id)));
}
