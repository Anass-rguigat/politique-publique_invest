import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import TablePagination from "../../../admin/TablePagination";
import ConfirmDialog from "../users/ConfirmDialog";
import { loadAdminLookups, lookupLabel } from "../_shared/adminLookups";

const PAGE_TYPE = "REGION_EN_CHIFFRES";
const PAGE_SIZE = 8;
const ACCENT = "#1d4ed8";
const ACCENT_SOFT = "#dbeafe";
export const CHIFFRES_BASE = "/admin/pages/region/chiffres";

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

/** Group PageContent rows by regionId → one list row per region. */
export function groupChiffresByRegion(list, lookups) {
  const map = new Map();
  for (const row of list || []) {
    if (row.pageType !== PAGE_TYPE) continue;
    const rid = row.regionId != null ? String(row.regionId) : "";
    if (!rid) continue;
    if (!map.has(rid)) {
      map.set(rid, {
        regionId: rid,
        regionLabel: lookupLabel(lookups, "regions", rid),
        stats: [],
        publishedCount: 0,
      });
    }
    const g = map.get(rid);
    g.stats.push({
      id: row.id,
      label: row.title || "",
      value: row.value1 || "",
      published: row.published !== false,
    });
    if (row.published !== false) g.publishedCount += 1;
  }
  return Array.from(map.values()).sort((a, b) =>
    String(a.regionLabel).localeCompare(String(b.regionLabel), "fr")
  );
}

export default function RegionChiffresListPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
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
        apiFetch("/admin/donnees/sections-page"),
        loadAdminLookups(),
      ]);
      setGroups(groupChiffresByRegion(Array.isArray(data) ? data : [], lk || {}));
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Impossible de charger les chiffres."));
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return groups;
    return groups.filter((g) => String(g.regionLabel || "").toLowerCase().includes(term));
  }, [groups, q]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [q]);

  async function confirmDelete() {
    if (!deleteTarget?.stats?.length) return;
    setDeleting(true);
    try {
      for (const s of deleteTarget.stats) {
        if (s.id) {
          await apiFetch(`/admin/donnees/sections-page/${s.id}`, { method: "DELETE" });
        }
      }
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
              <path d="M3 3v18h18" />
              <path d="M7 14l3-3 3 2 5-6" />
            </svg>
          </div>
          <div>
            <h1 className="p1l-title">Région en chiffres</h1>
            <p className="p1l-subtitle">
              Une ligne par région. Les libellés et valeurs se gèrent dans le formulaire (ajout
              multiple).
            </p>
          </div>
        </div>
        <div className="p1l-header-actions">
          <Link to={`${CHIFFRES_BASE}/new`} className="p1l-btn p1l-btn-primary">
            + Ajouter une région
          </Link>
        </div>
      </header>

      <div className="p1l-stats">
        <div className="p1l-stat">
          <div className="p1l-stat-label">Régions</div>
          <div className="p1l-stat-value">{groups.length}</div>
          <span className="p1l-stat-dot" style={{ background: ACCENT }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Indicateurs</div>
          <div className="p1l-stat-value">{groups.reduce((n, g) => n + g.stats.length, 0)}</div>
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
            placeholder="Rechercher une région…"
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
            {q.trim() ? "Aucune région ne correspond." : "Aucune région configurée."}
          </div>
        ) : (
          <div className="p1l-table-scroll">
            <table className="p1l-table">
              <thead>
                <tr>
                  <th>Région</th>
                  <th>Indicateurs</th>
                  <th className="p1l-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((g) => (
                  <tr key={g.regionId}>
                    <td>
                      <div className="p1l-cell-title">{g.regionLabel}</div>
                    </td>
                    <td>{g.stats.length}</td>
                    <td>
                      <div className="p1l-actions">
                        <button
                          type="button"
                          className="p1l-iconbtn"
                          title="Voir"
                          aria-label="Voir"
                          onClick={() => navigate(`${CHIFFRES_BASE}/${g.regionId}`)}
                        >
                          <IconEye />
                        </button>
                        <button
                          type="button"
                          className="p1l-iconbtn"
                          title="Modifier"
                          aria-label="Modifier"
                          onClick={() => navigate(`${CHIFFRES_BASE}/${g.regionId}/edit`)}
                        >
                          <IconPencil />
                        </button>
                        <button
                          type="button"
                          className="p1l-iconbtn is-danger"
                          title="Supprimer"
                          aria-label="Supprimer"
                          onClick={() => setDeleteTarget(g)}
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
        title="Supprimer les chiffres de cette région ?"
        description={
          deleteTarget ? (
            <>
              Tous les indicateurs de <strong>{deleteTarget.regionLabel}</strong> (
              {deleteTarget.stats.length}) seront définitivement supprimés.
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
