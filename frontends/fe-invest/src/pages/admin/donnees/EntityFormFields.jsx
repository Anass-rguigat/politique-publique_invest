import ImageField from "../ImageField";
import FileField from "../FileField";

/** Shared field renderer for Données create/edit/detail forms. */
export default function EntityFormFields({
  fields,
  form,
  onChange,
  lookups = {},
  readOnly = false,
  busy = false,
}) {
  const disabled = readOnly || busy;

  return (
    <div className="ind-form-grid">
      {(fields || []).map((f) => {
        if (f.type === "section") {
          return (
            <div key={f.key} className="ind-section-head ind-field-full">
              <div className="ind-section-title">{f.label}</div>
            </div>
          );
        }
        if (f.type === "select") {
          let options = f.options || lookups[f.lookup] || [];
          if (f.dependsOn) {
            const parentVal = form[f.dependsOn];
            if (parentVal) {
              const parentKey = f.parentKey || "regionId";
              options = options.filter(
                (o) => o[parentKey] == null || String(o[parentKey]) === String(parentVal)
              );
            }
          }
          const current = form[f.key] != null && form[f.key] !== "" ? String(form[f.key]) : "";
          return (
            <label key={f.key} className="ind-field ind-field-full">
              <span className="ind-label">
                {f.label}
                {f.required ? " *" : ""}
              </span>
              <select
                className="ind-input"
                value={current}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange(f.key, val);
                  if (Array.isArray(f.clears)) {
                    for (const k of f.clears) onChange(k, "");
                  }
                }}
                disabled={disabled || (f.dependsOn && !form[f.dependsOn])}
                required={Boolean(f.required)}
              >
                <option value="" disabled={Boolean(f.required)}>
                  {f.dependsOn && !form[f.dependsOn]
                    ? "Choisir d'abord le parent…"
                    : options.length
                      ? f.required
                        ? "Choisir…"
                        : "—"
                      : "Aucune option — créez-en dans Données"}
                </option>
                {options.map((o) => (
                  <option key={String(o.id)} value={String(o.id)}>
                    {o.label}
                  </option>
                ))}
              </select>
              {f.hint ? <span className="cms-image-hint">{f.hint}</span> : null}
            </label>
          );
        }
        if (f.type === "multiselect") {
          const options = lookups[f.lookup] || [];
          const selected = Array.isArray(form[f.key]) ? form[f.key] : [];
          return (
            <div key={f.key} className="ind-field ind-field-full">
              <span className="ind-label">{f.label}</span>
              <div className="cms-multiselect">
                {options.map((o) => {
                  const checked = selected.map(String).includes(String(o.id));
                  return (
                    <label key={o.id} className="cms-multiselect-item">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={(e) => {
                          const id = o.id;
                          const next = e.target.checked
                            ? [...selected, id]
                            : selected.filter((x) => String(x) !== String(id));
                          onChange(f.key, next);
                        }}
                      />
                      <span>{o.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        }
        if (f.type === "image") {
          const pathKey = f.pathKey || f.key;
          const imageKey = f.imageKey || `${pathKey}Preview`;
          const display = form[imageKey] || form[pathKey] || "";
          return (
            <div key={f.key} className="ind-field-full">
              <ImageField
                label={f.label}
                value={display}
                onChange={({ path, url }) => {
                  onChange(pathKey, path);
                  onChange(imageKey, url || path);
                  // Avoid stale aliases (imageUrl) overwriting the new path on save.
                  if (pathKey === "fichierImage") onChange("imageUrl", path || "");
                  if (pathKey === "heroImageUrl") onChange("heroImageUrl", path || "");
                }}
                disabled={disabled}
              />
            </div>
          );
        }
        if (f.type === "file") {
          const pathKey = f.pathKey || f.key;
          return (
            <div key={f.key} className="ind-field-full">
              <FileField
                label={f.label}
                value={form[pathKey] || ""}
                onChange={({ path }) => onChange(pathKey, path)}
                disabled={disabled}
              />
            </div>
          );
        }
        if (f.type === "checkbox") {
          return (
            <label key={f.key} className="ind-field ind-field-check ind-field-full">
              <input
                type="checkbox"
                checked={Boolean(form[f.key])}
                onChange={(e) => onChange(f.key, e.target.checked)}
                disabled={disabled}
              />
              <span>
                {f.label}
                {f.hint ? (
                  <span className="cms-image-hint" style={{ display: "block", fontWeight: 500 }}>
                    {f.hint}
                  </span>
                ) : null}
              </span>
            </label>
          );
        }
        return (
          <label
            key={f.key}
            className={`ind-field${f.type === "textarea" ? " ind-field-full" : " ind-field-full"}`}
          >
            <span className="ind-label">{f.label}</span>
            {f.type === "textarea" ? (
              <textarea
                className="ind-input"
                rows={f.rows || 3}
                value={form[f.key] ?? ""}
                onChange={(e) => onChange(f.key, e.target.value)}
                readOnly={readOnly}
                disabled={busy}
              />
            ) : (
              <input
                className="ind-input"
                type={f.type || "text"}
                value={form[f.key] ?? ""}
                onChange={(e) => onChange(f.key, e.target.value)}
                readOnly={readOnly}
                disabled={busy}
              />
            )}
            {f.hint ? <span className="cms-image-hint">{f.hint}</span> : null}
          </label>
        );
      })}
    </div>
  );
}
