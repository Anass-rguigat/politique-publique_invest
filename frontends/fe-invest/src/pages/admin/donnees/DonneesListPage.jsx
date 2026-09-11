import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import TablePagination from "../../../admin/TablePagination";
import ConfirmDialog from "../users/ConfirmDialog";
import { loadAdminLookups } from "../_shared/adminLookups";
import { afterMutation, getItemLabel, loadEntityList } from "./entityHelpers";

const PAGE_SIZE = 8;
const ACCENT = "#00402f";
const ACCENT_SOFT = "#ecfdf5";

function IconEye() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function IconPencil() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
    </svg>
  );
}
function IconTrash() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M19 6l-1 14H6L5 6" />
    </svg>
  );
}

export default function DonneesListPage(config) {
  const {
    title,
    description,
    endpoint,
    basePath,
    idField = "id",
    labelField = "title",
    pageTypeFilter = null,
    columns = null,
    listFilters = null,
    Icon = null,
    accentColor = ACCENT,
    accentSoft = ACCENT_SOFT,
  } = config;

  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [lookups, setLookups] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [filterValues, setFilterValues] = useState({});
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, lk] = await Promise.all([
        loadEntityList(endpoint, pageTypeFilter),
        loadAdminLookups(),
      ]);
      setRows(list);
      setLookups(lk || {});
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Impossible de charger les données."));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint, pageTypeFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const tableColumns = useMemo(() => {
    if (columns) return columns;
    return [{ key: "label", label: "Libellé", render: (item) => getItemLabel(item, labelField) }];
  }, [columns, labelField]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows.filter((item) => {
      if (Array.isArray(listFilters)) {
        for (const f of listFilters) {
          const selected = filterValues[f.key];
          if (!selected) continue;
          const raw = item[f.key];
          if (String(raw ?? "").toUpperCase() !== String(selected).toUpperCase()) return false;
        }
      }
      if (!term) return true;
      const hay = [
        getItemLabel(item, labelField),
        item.id,
        item.slug,
        item.description,
        item.name,
        item.groupe,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(term);
    });
  }, [rows, q, labelField, listFilters, filterValues]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const publishedCount = rows.filter((r) => r.published !== false).length;

  useEffect(() => {
    setPage(1);
  }, [q, filterValues]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    const id = deleteTarget[idField];
    setDeleting(true);
    try {
      await apiFetch(`/admin/donnees/${endpoint}/${id}`, { method: "DELETE" });
      afterMutation();
      setDeleteTarget(null);
      await load();
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Suppression impossible."));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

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
          <Link to={`${basePath}/new`} className="p1l-btn p1l-btn-primary">
            <Plus size={14} /> Nouveau
          </Link>
        </div>
      </header>

      <div className="p1l-stats">
        <div className="p1l-stat">
          <div className="p1l-stat-label">Total</div>
          <div className="p1l-stat-value">{rows.length}</div>
          <span className="p1l-stat-dot" style={{ background: accentColor }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Publiés</div>
          <div className="p1l-stat-value">{publishedCount}</div>
          <span className="p1l-stat-dot" style={{ background: "#16a34a" }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Filtrés</div>
          <div className="p1l-stat-value">{filtered.length}</div>
          <span className="p1l-stat-dot" style={{ background: "#0284c7" }} />
        </div>
      </div>

      <div className="p1l-toolbar">
        <div className="p1l-search">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            type="search"
            placeholder="Rechercher…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Rechercher"
          />
        </div>
        {Array.isArray(listFilters)
          ? listFilters.map((f) => {
              const opts = lookups?.[f.lookup] || [];
              const byId = Object.fromEntries(opts.map((o) => [String(o.id), o.label || o.id]));
              return (
                <label key={f.key} className="p1l-filter">
                  <span className="p1l-filter-label">{f.label}</span>
                  <select
                    value={filterValues[f.key] || ""}
                    onChange={(e) =>
                      setFilterValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                    }
                    aria-label={f.label}
                  >
                    <option value="">{f.allLabel || "Tous"}</option>
                    {Array.isArray(f.groups) && f.groups.length > 0
                      ? f.groups.map((g) => (
                          <optgroup key={g.id} label={g.label}>
                            {(g.ids || []).map((id) => (
                              <option key={id} value={id}>
                                {byId[id] || id}
                              </option>
                            ))}
                          </optgroup>
                        ))
                      : opts.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.label || o.id}
                          </option>
                        ))}
                  </select>
                </label>
              );
            })
          : null}
      </div>

      {error ? (
        <div className="p1l-banner p1l-banner-err" role="alert">
          {error}
        </div>
      ) : null}

      <div className="p1l-table-wrap">
        {loading ? (
          <div className="p1l-empty">Chargement…</div>
        ) : pageRows.length === 0 ? (
          <div className="p1l-empty">
            {q.trim() || Object.values(filterValues).some(Boolean)
              ? "Aucun résultat."
              : "Aucun élément."}
          </div>
        ) : (
          <div className="p1l-table-scroll">
            <table className="p1l-table">
              <thead>
                <tr>
                  {tableColumns.map((col) => (
                    <th key={col.key} className={col.key === "actions" ? "p1l-th-actions" : undefined}>
                      {col.label}
                    </th>
                  ))}
                  <th className="p1l-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((item) => {
                  const id = item[idField];
                  return (
                    <tr key={id}>
                      {tableColumns.map((col) => (
                        <td key={col.key}>
                          {col.render
                            ? col.render(item, { lookups })
                            : item[col.key] != null
                              ? String(item[col.key])
                              : "—"}
                        </td>
                      ))}
                      <td>
                        <div className="p1l-actions">
                          <button
                            type="button"
                            className="p1l-iconbtn"
                            title="Voir"
                            aria-label="Voir"
                            onClick={() => navigate(`${basePath}/${id}`)}
                          >
                            <IconEye />
                          </button>
                          <button
                            type="button"
                            className="p1l-iconbtn"
                            title="Modifier"
                            aria-label="Modifier"
                            onClick={() => navigate(`${basePath}/${id}/edit`)}
                          >
                            <IconPencil />
                          </button>
                          <button
                            type="button"
                            className="p1l-iconbtn is-danger"
                            title="Supprimer"
                            aria-label="Supprimer"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <IconTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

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
        open={Boolean(deleteTarget)}
        title="Supprimer cet élément ?"
        description="Cette action est définitive."
        confirmLabel="Supprimer"
        busy={deleting}
        busyLabel="Suppression…"
        danger
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
