import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Power } from "lucide-react";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import TablePagination from "../../../admin/TablePagination";
import ConfirmDialog from "../users/ConfirmDialog";
import { deleteParcoursResource } from "./parcoursHelpers";
import {
  buildParcoursPayload,
  fetchParcoursItem,
  loadParcoursLookups,
  prepareParcoursForm,
} from "./parcoursApiHelpers";
import "../../../styles/admin-entity.css";

const PAGE_SIZE = 10;
const NO_LOOKUPS = Object.freeze([]);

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

export default function ParcoursListPage(config) {
  const {
    title,
    description,
    resource,
    basePath,
    columns,
    listFilters,
    fields = [],
    emptyItem,
    hasGetById = true,
    Icon,
    accentColor = "#00402f",
    accentSoft = "#ecfdf5",
  } = config;

  const lookupKeys = useMemo(
    () => (Array.isArray(config.lookups) && config.lookups.length ? config.lookups : NO_LOOKUPS),
    [config.lookups]
  );
  const listFilterDefs = useMemo(
    () => (Array.isArray(listFilters) ? listFilters : NO_LOOKUPS),
    [listFilters]
  );

  const [pageData, setPageData] = useState(null);
  const [lookups, setLookups] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page - 1),
        size: String(PAGE_SIZE),
      });
      if (q) params.set("q", q);
      for (const [k, v] of Object.entries(filters)) {
        if (v) params.set(k, v);
      }
      const data = await apiFetch(`/admin/parcours/${resource}?${params}`);
      setPageData(data);
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Impossible de charger les données."));
      setPageData(null);
    } finally {
      setLoading(false);
    }
  }, [resource, page, q, filters]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const params = new URLSearchParams({ page: "0", size: "500" });
        if (q) params.set("q", q);
        for (const [k, v] of Object.entries(filters)) {
          if (v) params.set(k, v);
        }
        const data = await apiFetch(`/admin/parcours/${resource}?${params}`);
        if (cancelled) return;
        const all = data?.content ?? [];
        const total = Number(data?.totalElements ?? all.length) || 0;
        const active = all.filter((r) => r.active).length;
        // When the filtered set fits in one fetch, counts are exact.
        if (total <= all.length) {
          setStats({ total, active, inactive: all.length - active });
        } else {
          setStats({ total, active, inactive: Math.max(0, total - active) });
        }
      } catch {
        if (!cancelled) setStats({ total: 0, active: 0, inactive: 0 });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [resource, q, filters]);

  useEffect(() => {
    if (!lookupKeys.length && !listFilterDefs.length) return;
    let cancelled = false;
    const keys = [
      ...new Set([
        ...lookupKeys,
        ...listFilterDefs.map((f) => f.lookup).filter(Boolean),
      ]),
    ];
    loadParcoursLookups(keys)
      .then((lk) => {
        if (!cancelled) setLookups(lk);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [lookupKeys, listFilterDefs]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQ(qInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [qInput]);

  const rows = pageData?.content ?? [];
  const totalElements = pageData?.totalElements ?? 0;
  const totalPages = Math.max(1, pageData?.totalPages || 1);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    const result = await deleteParcoursResource(`/admin/parcours/${resource}/${deleteTarget.id}`);
    setBusy(false);
    setDeleteTarget(null);
    if (result.blocked) {
      setBlocked(result.blocked);
      return;
    }
    if (result.error) {
      setError(result.error);
      return;
    }
    await load();
  }

  async function confirmToggle() {
    if (!toggleTarget) return;
    setBusy(true);
    try {
      // List rows often lack FK ids required by PUT (e.g. scenarios). Load detail first.
      const detail = await fetchParcoursItem(resource, toggleTarget.id, hasGetById);
      const form = emptyItem
        ? prepareParcoursForm(detail, emptyItem)
        : { ...detail };
      const payload = buildParcoursPayload({ ...form, active: !toggleTarget.active }, fields);
      await apiFetch(`/admin/parcours/${resource}/${toggleTarget.id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setToggleTarget(null);
      await load();
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Mise à jour impossible."));
      setToggleTarget(null);
    } finally {
      setBusy(false);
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
          <div className="p1l-stat-value">{stats.total || totalElements}</div>
          <span className="p1l-stat-dot" style={{ background: accentColor }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Actifs</div>
          <div className="p1l-stat-value">{stats.active}</div>
          <span className="p1l-stat-dot" style={{ background: "#16a34a" }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Inactifs</div>
          <div className="p1l-stat-value">{stats.inactive}</div>
          <span className="p1l-stat-dot" style={{ background: "#94a3b8" }} />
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
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            aria-label="Rechercher"
          />
        </div>
        {listFilterDefs.map((f) => (
          <label key={f.key} className="p1l-filter">
            <span className="p1l-filter-label">{f.label}</span>
            <select
              value={filters[f.key] || ""}
              onChange={(e) => {
                setPage(1);
                setFilters((prev) => ({ ...prev, [f.key]: e.target.value }));
              }}
              aria-label={f.label}
            >
              <option value="">{f.allLabel || "Tous"}</option>
              {(lookups[f.lookup] || []).map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {error ? (
        <div className="p1l-banner p1l-banner-err" role="alert">
          {error}
        </div>
      ) : null}

      <div className="p1l-table-wrap">
        {loading ? (
          <p className="p1l-empty">Chargement…</p>
        ) : rows.length === 0 ? (
          <p className="p1l-empty">
            {q || Object.values(filters).some(Boolean) ? "Aucun résultat." : "Aucun élément."}
          </p>
        ) : (
          <div className="p1l-table-scroll">
            <table className="p1l-table">
              <thead>
                <tr>
                  {(columns || []).map((c) => (
                    <th key={c.key}>{c.label}</th>
                  ))}
                  <th className="p1l-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    {(columns || []).map((c) => (
                      <td key={c.key}>{c.render ? c.render(row) : row[c.key]}</td>
                    ))}
                    <td>
                      <div className="p1l-actions">
                        <Link to={`${basePath}/${row.id}`} className="p1l-iconbtn" title="Voir" aria-label="Voir">
                          <IconEye />
                        </Link>
                        <Link
                          to={`${basePath}/${row.id}/edit`}
                          className="p1l-iconbtn"
                          title="Modifier"
                          aria-label="Modifier"
                        >
                          <IconPencil />
                        </Link>
                        <button
                          type="button"
                          className="p1l-iconbtn"
                          title={row.active ? "Désactiver" : "Activer"}
                          aria-label={row.active ? "Désactiver" : "Activer"}
                          onClick={() => setToggleTarget(row)}
                        >
                          <Power size={14} />
                        </button>
                        <button
                          type="button"
                          className="p1l-iconbtn is-danger"
                          title="Supprimer"
                          aria-label="Supprimer"
                          onClick={() => setDeleteTarget(row)}
                        >
                          <IconTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <TablePagination
        page={page}
        totalPages={totalPages}
        totalItems={totalElements}
        pageSize={PAGE_SIZE}
        onPageChange={setPage}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Supprimer cet élément ?"
        description="Cette action est définitive si aucune dépendance n’existe."
        confirmLabel="Supprimer"
        busy={busy}
        busyLabel="Suppression…"
        danger
        onCancel={() => !busy && setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
      <ConfirmDialog
        open={Boolean(toggleTarget)}
        title={toggleTarget?.active ? "Désactiver ?" : "Activer ?"}
        description={
          toggleTarget
            ? `Confirmer le changement de statut pour « ${toggleTarget.name || toggleTarget.excelCode || toggleTarget.id} ».`
            : ""
        }
        confirmLabel={toggleTarget?.active ? "Désactiver" : "Activer"}
        busy={busy}
        busyLabel="Mise à jour…"
        onCancel={() => !busy && setToggleTarget(null)}
        onConfirm={confirmToggle}
      />
      <ConfirmDialog
        open={Boolean(blocked)}
        title="Suppression impossible"
        description={blocked || ""}
        confirmLabel="OK"
        onCancel={() => setBlocked(null)}
        onConfirm={() => setBlocked(null)}
      />
    </div>
  );
}
