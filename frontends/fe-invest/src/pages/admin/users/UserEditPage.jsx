import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import UserForm from "./UserForm";
import { validateUserForm } from "./userFormUtils";

export default function UserEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    fullName: "",
    email: "",
    password: "",
    active: true,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const list = await apiFetch("/admin/users");
      const u = (Array.isArray(list) ? list : []).find((x) => String(x.id) === String(id));
      if (!u) {
        setError("Utilisateur introuvable.");
        return;
      }
      setForm({
        username: u.username || "",
        fullName: u.fullName || "",
        email: u.email || "",
        password: "",
        active: Boolean(u.active),
      });
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Chargement impossible."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const fe = validateUserForm(form, { isNew: false });
    setFieldErrors(fe);
    if (Object.keys(fe).length) return;

    setBusy(true);
    try {
      const body = {
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        role: "ADMIN",
        active: Boolean(form.active),
      };
      if (form.password) body.password = form.password;
      await apiFetch(`/admin/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      navigate(`/admin/users/${id}`, { replace: true });
    } catch (err) {
      if (err?.fieldErrors && typeof err.fieldErrors === "object") {
        setFieldErrors(err.fieldErrors);
      }
      setError(getUserFacingErrorMessage(err, "Enregistrement impossible."));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="ind-page">
        <p className="ind-muted">Chargement…</p>
      </div>
    );
  }

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to={`/admin/users/${id}`} className="ind-back">
            ← Fiche utilisateur
          </Link>
          <h1 className="ind-title">Modifier l&apos;utilisateur</h1>
          <p className="ind-sub">@{form.username}</p>
        </div>
      </header>

      {error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {error}
        </div>
      ) : null}

      <form className="ind-card" onSubmit={onSubmit} noValidate>
        <UserForm
          form={form}
          setForm={setForm}
          fieldErrors={fieldErrors}
          setFieldErrors={setFieldErrors}
          isNew={false}
          busy={busy}
        />
        <div className="ind-form-actions">
          <Link to={`/admin/users/${id}`} className="ind-btn ind-btn-ghost">
            Annuler
          </Link>
          <button type="submit" className="ind-btn ind-btn-ok" disabled={busy}>
            {busy ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}
