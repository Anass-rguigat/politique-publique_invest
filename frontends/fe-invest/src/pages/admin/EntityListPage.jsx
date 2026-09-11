import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Eye,
  X,
} from "lucide-react";
import { apiFetch } from "../../admin/api";
import { adminToastError } from "../../admin/notify";
import TablePagination from "../../admin/TablePagination";
import ImageField from "./ImageField";
import FileField from "./FileField";
import { mediaUrl } from "../../admin/media";
import ConfirmDialog from "./users/ConfirmDialog";

let lookupsCache = null;

function toLookupOptions(rows, labelKeys = ["name", "title", "label"]) {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((row) => {
      const id = row?.id;
      if (id == null || id === "") return null;
      let label = "";
      for (const k of labelKeys) {
        if (row[k]) {
          label = String(row[k]);
          break;
        }
      }
      return { id: String(id), label: label || String(id) };
    })
    .filter(Boolean);
}

async function ensureLookupKey(lookups, key, endpoint) {
  if (Array.isArray(lookups[key]) && lookups[key].length > 0) return;
  try {
    const rows = await apiFetch(`/admin/donnees/${endpoint}`);
    lookups[key] = toLookupOptions(rows);
  } catch {
    if (!Array.isArray(lookups[key])) lookups[key] = [];
  }
}

export function clearLookupsCache() {
  lookupsCache = null;
}

async function loadLookups() {
  if (lookupsCache) return lookupsCache;
  let data = {};
  try {
    data = (await apiFetch("/admin/donnees/lookups")) || {};
  } catch {
    data = {};
  }
  // Fiche secteur / région need these even if the merged lookups call partially failed.
  await ensureLookupKey(data, "secteurs", "secteurs");
  await ensureLookupKey(data, "regions", "regions");
  lookupsCache = data;
  return lookupsCache;
}

const PAGE_SIZE = 8;

export default function EntityListPage({
  title,
  description,
  endpoint,
  idField = "id",
  labelField = "title",
  fields = [],
  emptyItem = () => ({}),
  pageTypeFilter = null,
  lockPageType = null,
  icon: Icon = null,
  accentColor = "#00402f",
  accentSoft = "#ecfdf5",
  columns = null,
}) {
  const [items, setItems] = useState([]);
  const [lookups, setLookups] = useState(lookupsCache || {});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(emptyItem());
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    void loadLookups().then(setLookups).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch(`/admin/donnees/${endpoint}`);
      let list = Array.isArray(data) ? data : [];
      if (pageTypeFilter) {
        list = list.filter((item) => item.pageType === pageTypeFilter);
      }
      setItems(list);
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setLoading(false);
    }
  }, [endpoint, pageTypeFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  const getLabel = (item) => {
    const val = item[labelField] || item.name || item.titre || item.intituleProjet || item.id;
    return val || "—";
  };

  const tableColumns = columns || [
    { key: "label", label: "Libellé", render: (item) => getLabel(item) },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      const hay = [getLabel(item), item.id, item.slug, item.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, labelField]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [query, items.length]);

  const startCreate = () => {
    const base = emptyItem();
    if (lockPageType) base.pageType = lockPageType;
    setEditing("new");
    setViewing(null);
    setForm(base);
  };

  const startEdit = (item) => {
    setEditing(item[idField]);
    setViewing(null);
    const next = { ...item };
    for (const f of fields) {
      if (f.type === "checkbox") {
        const aliases = f.aliases || [];
        const raw = [f.key, ...aliases].map((k) => next[k]).find((v) => v !== undefined);
        next[f.key] = Boolean(raw);
      }
      if (f.type === "image") {
        const pathKey = f.pathKey || f.key;
        const imageKey = f.imageKey || `${pathKey}Preview`;
        const stored = next[pathKey] || next.heroImageUrl || next.fichierImage;
        if (stored) {
          next[imageKey] = mediaUrl(stored);
        }
      }
    }
    if (next.heroImageUrl && !next.heroImageUrl.startsWith("http")) {
      next.heroImageUrl = mediaUrl(next.heroImageUrl);
    }
    setForm(next);
  };

  const startView = (item) => {
    setViewing(item);
    setEditing(null);
    const next = { ...item };
    for (const f of fields) {
      if (f.type === "image") {
        const pathKey = f.pathKey || f.key;
        const imageKey = f.imageKey || `${pathKey}Preview`;
        const stored = next[pathKey] || next.heroImageUrl || next.fichierImage;
        if (stored) {
          next[imageKey] = mediaUrl(stored);
        }
      }
    }
    setForm(next);
  };

  const cancel = () => {
    setEditing(null);
    setViewing(null);
    setForm(emptyItem());
  };

  const onChange = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    setSaving(true);
    setError("");
    const payload = { ...form };
    if (payload.published === undefined) payload.published = true;
    for (const f of fields) {
      if (f.type === "checkbox") {
        payload[f.key] = Boolean(form[f.key]);
      }
    }
    if (lockPageType) payload.pageType = lockPageType;
    for (const f of fields) {
      if (f.type === "image") {
        const imageKey = f.imageKey || `${f.pathKey || f.key}Preview`;
        delete payload[imageKey];
      }
    }
    try {
      if (editing === "new") {
        await apiFetch(`/admin/donnees/${endpoint}`, { method: "POST", body: JSON.stringify(payload) });
      } else {
        await apiFetch(`/admin/donnees/${endpoint}/${editing}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      }
      cancel();
      await load();
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await apiFetch(`/admin/donnees/${endpoint}/${deleteId}`, { method: "DELETE" });
      if (viewing?.[idField] === deleteId || editing === deleteId) cancel();
      setDeleteId(null);
      await load();
    } catch (err) {
      setError(adminToastError(err));
      setDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  const renderField = (f, readOnly = false) => {
    if (f.type === "section") {
      return (
        <div key={f.key} className="ind-section-head">
          <div className="ind-section-title">{f.label}</div>
        </div>
      );
    }
    if (f.type === "select") {
      const options = f.options || lookups[f.lookup] || [];
      const current = form[f.key] != null && form[f.key] !== "" ? String(form[f.key]) : "";
      return (
        <label key={f.key} className="ind-field">
          <span>
            {f.label}
            {f.required ? " *" : ""}
          </span>
          <select
            value={current}
            onChange={(e) => onChange(f.key, e.target.value)}
            disabled={readOnly}
            required={Boolean(f.required)}
          >
            <option value="" disabled={Boolean(f.required)}>
              {options.length ? (f.required ? "Choisir…" : "—") : "Chargement des options…"}
            </option>
            {options.map((o) => (
              <option key={String(o.id)} value={String(o.id)}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      );
    }
    if (f.type === "multiselect") {
      const options = lookups[f.lookup] || [];
      const selected = Array.isArray(form[f.key]) ? form[f.key] : [];
      return (
        <div key={f.key} className="ind-field ind-field-full">
          <span>{f.label}</span>
          <div className="cms-multiselect">
            {options.map((o) => {
              const checked = selected.includes(o.id);
              return (
                <label key={o.id} className="cms-multiselect-item">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={readOnly}
                    onChange={(e) => {
                      const next = e.target.checked
                        ? [...selected, o.id]
                        : selected.filter((id) => id !== o.id);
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
        <ImageField
          key={f.key}
          label={f.label}
          value={display}
          onChange={({ path, url }) => {
            onChange(pathKey, path);
            onChange(imageKey, url || path);
          }}
          disabled={readOnly}
        />
      );
    }
    if (f.type === "file") {
      const pathKey = f.pathKey || f.key;
      return (
        <FileField
          key={f.key}
          label={f.label}
          value={form[pathKey] || ""}
          onChange={({ path }) => onChange(pathKey, path)}
          disabled={readOnly}
        />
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
            readOnly={readOnly}
          />
        ) : f.type === "checkbox" ? (
          <input
            type="checkbox"
            checked={Boolean(form[f.key])}
            onChange={(e) => onChange(f.key, e.target.checked)}
            disabled={readOnly}
          />
        ) : (
          <input
            type={f.type || "text"}
            value={form[f.key] ?? ""}
            onChange={(e) => onChange(f.key, e.target.value)}
            readOnly={readOnly}
          />
        )}
      </label>
    );
  };

  const panelOpen = Boolean(editing || viewing);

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
        <div className="p1l-header-actions">
          <button type="button" onClick={startCreate} className="p1l-btn p1l-btn-primary">
            <Plus size={14} /> Nouveau
          </button>
        </div>
      </header>

      {error ? <div className="cms-alert cms-alert--error">{error}</div> : null}

      <div className="p1l-stats">
        <div className="p1l-stat">
          <div className="p1l-stat-label">Total</div>
          <div className="p1l-stat-value">{items.length}</div>
          <div className="p1l-stat-dot" style={{ background: accentColor }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Publiés</div>
          <div className="p1l-stat-value">{items.length}</div>
          <div className="p1l-stat-dot" style={{ background: "#16a34a" }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Résultats filtrés</div>
          <div className="p1l-stat-value">{filtered.length}</div>
          <div className="p1l-stat-dot" style={{ background: "#0284c7" }} />
        </div>
      </div>

      {panelOpen ? (
        <div className="ind-card cms-form-card">
          <div className="ind-header">
            <h2 className="ind-title">
              {viewing ? "Consultation" : editing === "new" ? "Création" : "Modification"}
            </h2>
            <button type="button" className="p1l-iconbtn" onClick={cancel} aria-label="Fermer">
              <X size={16} />
            </button>
          </div>
          <div className="ind-form-grid">
            {fields.filter((f) => f.key !== "published").map((f) => renderField(f, Boolean(viewing)))}
          </div>
          {!viewing ? (
            <div className="cms-form-actions">
              <button type="button" className="p1l-btn p1l-btn-ghost" onClick={cancel}>
                Annuler
              </button>
              <button
                type="button"
                className="p1l-btn p1l-btn-primary"
                onClick={save}
                disabled={saving}
              >
                {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          ) : (
            <div className="cms-form-actions">
              <button type="button" className="p1l-btn p1l-btn-ghost" onClick={cancel}>
                Fermer
              </button>
              <button
                type="button"
                className="p1l-btn p1l-btn-primary"
                onClick={() => startEdit(viewing)}
              >
                <Pencil size={14} /> Modifier
              </button>
            </div>
          )}
        </div>
      ) : null}

      <div className="p1l-toolbar">
        <div className="p1l-search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Rechercher…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="p1l-table-wrap">
        <table className="p1l-table">
          <thead>
            <tr>
              {tableColumns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={tableColumns.length + 1}>Chargement…</td>
              </tr>
            ) : paged.length === 0 ? (
              <tr>
                <td colSpan={tableColumns.length + 1}>Aucun élément.</td>
              </tr>
            ) : (
              paged.map((item) => (
                <tr key={item[idField]}>
                  {tableColumns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(item) : item[col.key] ?? "—"}
                    </td>
                  ))}
                  <td>
                    <div className="p1l-actions">
                      <button
                        type="button"
                        className="p1l-iconbtn"
                        onClick={() => startView(item)}
                        title="Consulter"
                      >
                        <Eye size={14} />
                      </button>
                      <button
                        type="button"
                        className="p1l-iconbtn"
                        onClick={() => startEdit(item)}
                        title="Modifier"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="p1l-iconbtn is-danger"
                        onClick={() => setDeleteId(item[idField])}
                        title="Supprimer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {!loading && filtered.length > 0 ? (
          <TablePagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Supprimer cet élément ?"
        description="Cette action est définitive. L’élément sera retiré de la plateforme."
        confirmLabel="Supprimer"
        busy={deleting}
        busyLabel="Suppression…"
        danger
        onCancel={() => !deleting && setDeleteId(null)}
        onConfirm={remove}
      />
    </div>
  );
}
