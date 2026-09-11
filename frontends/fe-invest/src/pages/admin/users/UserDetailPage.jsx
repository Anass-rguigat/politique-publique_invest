import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import ConfirmDialog from "./ConfirmDialog";
import { StatusBadge } from "./StatusBadge";
import { formatTs } from "./userFormUtils";

export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await apiFetch("/admin/users");
      const u = (Array.isArray(list) ? list : []).find((x) => String(x.id) === String(id));
      if (!u) {
        setError("Utilisateur introuvable.");
        setUser(null);
        return;
      }
      setUser(u);
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Chargement impossible."));
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await apiFetch(`/admin/users/${id}`, { method: "DELETE" });
      navigate("/admin/users", { replace: true });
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

  if (!user) {
    return (
      <div className="ind-page">
        <Link to="/admin/users" className="ind-back">
          ← Utilisateurs
        </Link>
        <div className="ind-banner ind-banner-err" role="alert">
          {error || "Utilisateur introuvable."}
        </div>
      </div>
    );
  }

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to="/admin/users" className="ind-back">
            ← Utilisateurs
          </Link>
          <div className="ind-title-row">
            <h1 className="ind-title">{user.fullName || user.username}</h1>
            <StatusBadge active={user.active} />
          </div>
          <p className="ind-sub">@{user.username}</p>
        </div>
        <div className="ind-header-actions">
          <Link to={`/admin/users/${id}/edit`} className="ind-btn ind-btn-ok">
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
        <h2 className="ind-card-title">Fiche</h2>
        <dl className="ind-dl">
          <div className="ind-dl-row">
            <dt>Identifiant</dt>
            <dd>{user.username}</dd>
          </div>
          <div className="ind-dl-row">
            <dt>Nom complet</dt>
            <dd>{user.fullName || "—"}</dd>
          </div>
          <div className="ind-dl-row">
            <dt>E-mail</dt>
            <dd>{user.email || "—"}</dd>
          </div>
          <div className="ind-dl-row">
            <dt>Rôle</dt>
            <dd>Administrateur</dd>
          </div>
          <div className="ind-dl-row">
            <dt>Statut</dt>
            <dd>
              <StatusBadge active={user.active} />
            </dd>
          </div>
          <div className="ind-dl-row">
            <dt>Dernière connexion</dt>
            <dd>{formatTs(user.lastLoginAt)}</dd>
          </div>
        </dl>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Supprimer l'utilisateur ?"
        description={
          <>
            Le compte <strong>{user.fullName || user.username}</strong> (@{user.username}) sera
            définitivement supprimé.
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
