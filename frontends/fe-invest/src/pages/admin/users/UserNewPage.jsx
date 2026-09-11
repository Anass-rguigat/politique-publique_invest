import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import UserForm from "./UserForm";
import { validateUserForm } from "./userFormUtils";

export default function UserNewPage() {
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
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    const fe = validateUserForm(form, { isNew: true });
    setFieldErrors(fe);
    if (Object.keys(fe).length) return;

    setBusy(true);
    try {
      const created = await apiFetch("/admin/users", {
        method: "POST",
        body: JSON.stringify({
          username: form.username.trim(),
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
          role: "ADMIN",
          active: Boolean(form.active),
        }),
      });
      navigate(`/admin/users/${created.id}`, { replace: true });
    } catch (err) {
      if (err?.fieldErrors && typeof err.fieldErrors === "object") {
        setFieldErrors(err.fieldErrors);
      }
      setError(getUserFacingErrorMessage(err, "Création impossible."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to="/admin/users" className="ind-back">
            ← Utilisateurs
          </Link>
          <h1 className="ind-title">Nouvel utilisateur</h1>
          <p className="ind-sub">Créer un compte administrateur CMS Invest Morocco.</p>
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
          isNew
          busy={busy}
        />
        <div className="ind-form-actions">
          <Link to="/admin/users" className="ind-btn ind-btn-ghost">
            Annuler
          </Link>
          <button type="submit" className="ind-btn ind-btn-ok" disabled={busy}>
            {busy ? "Création…" : "Créer l'utilisateur"}
          </button>
        </div>
      </form>
    </div>
  );
}
