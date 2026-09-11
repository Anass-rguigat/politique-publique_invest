/**
 * Formulaire partagé création / édition utilisateur CMS.
 */
export default function UserForm({
  form,
  setForm,
  fieldErrors,
  setFieldErrors,
  isNew,
  busy,
}) {
  const err = (key) => fieldErrors?.[key];

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (fieldErrors?.[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  return (
    <div className="ind-form-grid">
      <label className="ind-field">
        <span className="ind-label">
          Identifiant {isNew ? <em>*</em> : null}
        </span>
        <input
          className={`ind-input${err("username") ? " ind-input-err" : ""}`}
          value={form.username}
          disabled={!isNew || busy}
          autoComplete="username"
          onChange={(e) => set("username", e.target.value)}
        />
        {err("username") ? <span className="ind-field-err">{err("username")}</span> : null}
      </label>

      <label className="ind-field">
        <span className="ind-label">
          Nom complet <em>*</em>
        </span>
        <input
          className={`ind-input${err("fullName") ? " ind-input-err" : ""}`}
          value={form.fullName}
          disabled={busy}
          autoComplete="name"
          onChange={(e) => set("fullName", e.target.value)}
        />
        {err("fullName") ? <span className="ind-field-err">{err("fullName")}</span> : null}
      </label>

      <label className="ind-field">
        <span className="ind-label">
          E-mail <em>*</em>
        </span>
        <input
          type="email"
          className={`ind-input${err("email") ? " ind-input-err" : ""}`}
          value={form.email}
          disabled={busy}
          autoComplete="email"
          onChange={(e) => set("email", e.target.value)}
        />
        {err("email") ? <span className="ind-field-err">{err("email")}</span> : null}
      </label>

      <label className="ind-field">
        <span className="ind-label">
          Mot de passe {isNew ? <em>*</em> : <span className="ind-hint-inline">(optionnel)</span>}
        </span>
        <input
          type="password"
          className={`ind-input${err("password") ? " ind-input-err" : ""}`}
          value={form.password}
          disabled={busy}
          autoComplete={isNew ? "new-password" : "new-password"}
          placeholder={isNew ? "Min. 12 caractères" : "Laisser vide pour ne pas changer"}
          onChange={(e) => set("password", e.target.value)}
        />
        {err("password") ? <span className="ind-field-err">{err("password")}</span> : null}
        {!err("password") ? (
          <span className="ind-hint">
            12 caractères min. · majuscule, minuscule, chiffre et symbole · ne pas inclure l&apos;identifiant
          </span>
        ) : null}
      </label>

      <label className="ind-field ind-field-check">
        <input
          type="checkbox"
          checked={Boolean(form.active)}
          disabled={busy}
          onChange={(e) => set("active", e.target.checked)}
        />
        <span>Compte actif</span>
      </label>
    </div>
  );
}
