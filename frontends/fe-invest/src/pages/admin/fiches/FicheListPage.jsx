import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import TablePagination from "../../../admin/TablePagination";
import { mediaUrl } from "../../../admin/media";
import ConfirmDialog from "../users/ConfirmDialog";
import { loadAdminLookups, lookupLabel } from "../_shared/adminLookups";

const PAGE_SIZE = 8;
const ACCENT = "#1d4ed8";
const ACCENT_SOFT = "#dbeafe";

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

export default function FicheListPage({
  title,
  subtitle,
  endpoint,
  basePath,
  parentField,
  parentLookup,
  parentColumnLabel,
}) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [lookups, setLookups] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [data, lk] = await Promise.all([
        apiFetch(`/admin/donnees/${endpoint}`),
        loadAdminLookups(),
      ]);
      setRows(Array.isArray(data) ? data : []);
      setLookups(lk || {});
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Impossible de charger les fiches."));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((r) => {
      const parent = lookupLabel(lookups, parentLookup, r[parentField]).toLowerCase();
      return [r.title, r.slug, parent].some((v) => String(v || "").toLowerCase().includes(term));
    });
  }, [rows, q, lookups, parentField, parentLookup]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const publishedCount = rows.filter((r) => r.published !== false).length;

  useEffect(() => {
    setPage(1);
  }, [q]);

  async function confirmDelete() {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    try {
      await apiFetch(`/admin/donnees/${endpoint}/${deleteTarget.id}`, { method: "DELETE" });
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
          <div className="p1l-icon-box" style={{ background: ACCENT_SOFT, color: ACCENT }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="M3 9h18" />
              <path d="M9 21V9" />
            </svg>
          </div>
          <div>
            <h1 className="p1l-title">{title}</h1>
            <p className="p1l-subtitle">{subtitle}</p>
          </div>
        </div>
        <div className="p1l-header-actions">
          <Link to={`${basePath}/new`} className="p1l-btn p1l-btn-primary">
            + Nouvelle fiche
          </Link>
        </div>
      </header>

      <div className="p1l-stats">
        <div className="p1l-stat">
          <div className="p1l-stat-label">Total</div>
          <div className="p1l-stat-value">{rows.length}</div>
          <span className="p1l-stat-dot" style={{ background: ACCENT }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Publiés</div>
          <div className="p1l-stat-value">{publishedCount}</div>
          <span className="p1l-stat-dot" style={{ background: "#059669" }} />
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
            {q.trim() ? "Aucun résultat." : "Aucune fiche pour le moment."}
          </div>
        ) : (
          <div className="p1l-table-scroll">
            <table className="p1l-table">
              <thead>
                <tr>
                  <th>Titre</th>
                  <th>{parentColumnLabel}</th>
                  <th>Image</th>
                  <th>Statut</th>
                  <th className="p1l-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((r) => {
                  const img = r.fichierImage || r.heroImageUrl;
                  return (
                    <tr key={r.id}>
                      <td>
                        <div className="p1l-cell-title">{r.title || "—"}</div>
                        {r.slug ? <div className="p1l-cell-sub">{r.slug}</div> : null}
                      </td>
                      <td>{lookupLabel(lookups, parentLookup, r[parentField])}</td>
                      <td>
                        {img ? (
                          <img
                            src={mediaUrl(img)}
                            alt=""
                            style={{ height: 40, width: 64, objectFit: "cover", borderRadius: 6 }}
                          />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <span
                          className="p1l-badge"
                          style={{
                            color: r.published !== false ? "#059669" : "#64748b",
                            background: r.published !== false ? "#d1fae5" : "#f1f5f9",
                          }}
                        >
                          {r.published !== false ? "Publié" : "Brouillon"}
                        </span>
                      </td>
                      <td>
                        <div className="p1l-actions">
                          <button
                            type="button"
                            className="p1l-iconbtn"
                            title="Voir"
                            aria-label="Voir"
                            onClick={() => navigate(`${basePath}/${r.id}`)}
                          >
                            <IconEye />
                          </button>
                          <button
                            type="button"
                            className="p1l-iconbtn"
                            title="Modifier"
                            aria-label="Modifier"
                            onClick={() => navigate(`${basePath}/${r.id}/edit`)}
                          >
                            <IconPencil />
                          </button>
                          <button
                            type="button"
                            className="p1l-iconbtn is-danger"
                            title="Supprimer"
                            aria-label="Supprimer"
                            onClick={() => setDeleteTarget(r)}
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
        title="Supprimer la fiche ?"
        description={
          deleteTarget ? (
            <>
              La fiche <strong>{deleteTarget.title || "sans titre"}</strong> sera définitivement
              supprimée.
            </>
          ) : null
        }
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
