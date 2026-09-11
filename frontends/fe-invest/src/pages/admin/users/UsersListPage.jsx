import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import TablePagination from "../../../admin/TablePagination";
import ConfirmDialog from "./ConfirmDialog";
import { StatusBadge } from "./StatusBadge";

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

export default function UsersListPage() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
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
      const data = await apiFetch("/admin/users");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Impossible de charger les utilisateurs."));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((u) =>
      [u.username, u.fullName, u.email].some((v) => String(v || "").toLowerCase().includes(term))
    );
  }, [rows, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [q]);

  const activeCount = rows.filter((u) => u.active).length;

  async function confirmDelete() {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    try {
      await apiFetch(`/admin/users/${deleteTarget.id}`, { method: "DELETE" });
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
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <h1 className="p1l-title">Utilisateurs</h1>
            <p className="p1l-subtitle">
              Comptes administrateurs du CMS Invest Morocco. Authentification via le portail sécurisé.
            </p>
          </div>
        </div>
        <div className="p1l-header-actions">
          <Link to="/admin/users/new" className="p1l-btn p1l-btn-primary">
            + Nouvel utilisateur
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
          <div className="p1l-stat-label">Actifs</div>
          <div className="p1l-stat-value">{activeCount}</div>
          <span className="p1l-stat-dot" style={{ background: "#059669" }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Inactifs</div>
          <div className="p1l-stat-value">{rows.length - activeCount}</div>
          <span className="p1l-stat-dot" style={{ background: "#64748b" }} />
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
            placeholder="Rechercher un utilisateur…"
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
            {q.trim() ? "Aucun utilisateur ne correspond à la recherche." : "Aucun utilisateur pour le moment."}
          </div>
        ) : (
          <div className="p1l-table-scroll">
            <table className="p1l-table">
              <thead>
                <tr>
                  <th>Utilisateur</th>
                  <th>E-mail</th>
                  <th>Statut</th>
                  <th className="p1l-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="p1l-user-cell">
                        <span className="p1l-avatar" style={{ background: ACCENT_SOFT, color: ACCENT }}>
                          {(u.fullName || u.username || "?").charAt(0).toUpperCase()}
                        </span>
                        <div>
                          <div className="p1l-cell-title">{u.fullName || "—"}</div>
                          <div className="p1l-cell-sub">@{u.username}</div>
                        </div>
                      </div>
                    </td>
                    <td>{u.email || "—"}</td>
                    <td>
                      <StatusBadge active={u.active} />
                    </td>
                    <td>
                      <div className="p1l-actions">
                        <button
                          type="button"
                          className="p1l-iconbtn"
                          title="Voir"
                          aria-label="Voir"
                          onClick={() => navigate(`/admin/users/${u.id}`)}
                        >
                          <IconEye />
                        </button>
                        <button
                          type="button"
                          className="p1l-iconbtn"
                          title="Modifier"
                          aria-label="Modifier"
                          onClick={() => navigate(`/admin/users/${u.id}/edit`)}
                        >
                          <IconPencil />
                        </button>
                        <button
                          type="button"
                          className="p1l-iconbtn is-danger"
                          title="Supprimer"
                          aria-label="Supprimer"
                          onClick={() => setDeleteTarget(u)}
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
        title="Supprimer l'utilisateur ?"
        description={
          deleteTarget ? (
            <>
              Le compte <strong>{deleteTarget.fullName || deleteTarget.username}</strong> (
              @{deleteTarget.username}) sera définitivement supprimé.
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
