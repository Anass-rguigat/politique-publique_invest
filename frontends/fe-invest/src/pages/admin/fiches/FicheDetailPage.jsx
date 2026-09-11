import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import { mediaUrl } from "../../../admin/media";
import ConfirmDialog from "../users/ConfirmDialog";
import { loadAdminLookups, lookupLabel } from "../_shared/adminLookups";

export default function FicheDetailPage({
  title,
  endpoint,
  basePath,
  parentField,
  parentLabel,
  parentLookup,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [row, setRow] = useState(null);
  const [lookups, setLookups] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, lk] = await Promise.all([
        apiFetch(`/admin/donnees/${endpoint}`),
        loadAdminLookups(),
      ]);
      setLookups(lk || {});
      const found = (Array.isArray(list) ? list : []).find((x) => String(x.id) === String(id));
      if (!found) {
        setError("Fiche introuvable.");
        setRow(null);
        return;
      }
      setRow(found);
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Chargement impossible."));
      setRow(null);
    } finally {
      setLoading(false);
    }
  }, [endpoint, id]);

  useEffect(() => {
    load();
  }, [load]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await apiFetch(`/admin/donnees/${endpoint}/${id}`, { method: "DELETE" });
      navigate(basePath, { replace: true });
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Suppression impossible."));
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="ind-page">
        <p className="ind-muted">Chargement…</p>
      </div>
    );
  }

  if (!row) {
    return (
      <div className="ind-page">
        <Link to={basePath} className="ind-back">
          ← {title}
        </Link>
        <div className="ind-banner ind-banner-err" role="alert">
          {error || "Fiche introuvable."}
        </div>
      </div>
    );
  }

  const img = row.fichierImage || row.heroImageUrl;
  const stats = [1, 2, 3, 4]
    .map((n) => ({
      label: row[`statsLabel${n}`],
      value: row[`statsValue${n}`],
    }))
    .filter((s) => s.label || s.value);

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to={basePath} className="ind-back">
            ← {title}
          </Link>
          <div className="ind-title-row">
            <h1 className="ind-title">{row.title || "Sans titre"}</h1>
            <span
              className="p1l-badge"
              style={{
                color: row.published !== false ? "#059669" : "#64748b",
                background: row.published !== false ? "#d1fae5" : "#f1f5f9",
              }}
            >
              {row.published !== false ? "Publié" : "Brouillon"}
            </span>
          </div>
          <p className="ind-sub">
            {parentLabel} : {lookupLabel(lookups, parentLookup, row[parentField])}
          </p>
        </div>
        <div className="ind-header-actions">
          <Link to={`${basePath}/${id}/edit`} className="ind-btn ind-btn-ok">
            Modifier
          </Link>
          <button type="button" className="ind-btn ind-btn-no" onClick={() => setDeleteOpen(true)}>
            Supprimer
          </button>
        </div>
      </header>

      {error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {error}
        </div>
      ) : null}

      <div className="ind-card">
        <h2 className="ind-card-title">Contenu</h2>
        <dl className="ind-dl">
          <div className="ind-dl-row">
            <dt>Slug</dt>
            <dd>{row.slug || "—"}</dd>
          </div>
          <div className="ind-dl-row">
            <dt>Accroche</dt>
            <dd>{row.tagline || "—"}</dd>
          </div>
          <div className="ind-dl-row">
            <dt>Description</dt>
            <dd style={{ whiteSpace: "pre-wrap" }}>{row.description || "—"}</dd>
          </div>
          <div className="ind-dl-row">
            <dt>Image hero</dt>
            <dd>
              {img ? (
                <img
                  src={mediaUrl(img)}
                  alt=""
                  style={{ maxWidth: "100%", maxHeight: 220, borderRadius: 12, objectFit: "cover" }}
                />
              ) : (
                "—"
              )}
            </dd>
          </div>
        </dl>
      </div>

      <div className="ind-card">
        <h2 className="ind-card-title">Statistiques</h2>
        {stats.length === 0 ? (
          <p className="ind-muted">Aucune statistique renseignée.</p>
        ) : (
          <dl className="ind-dl">
            {stats.map((s, i) => (
              <div key={i} className="ind-dl-row">
                <dt>{s.label || `Stat ${i + 1}`}</dt>
                <dd>{s.value || "—"}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Supprimer la fiche ?"
        description={
          <>
            La fiche <strong>{row.title || "sans titre"}</strong> sera définitivement supprimée.
          </>
        }
        confirmLabel="Supprimer"
        busy={deleting}
        busyLabel="Suppression…"
        danger
        onCancel={() => !deleting && setDeleteOpen(false)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
