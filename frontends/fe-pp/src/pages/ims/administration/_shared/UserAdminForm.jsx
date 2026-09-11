import { useState } from "react";
import { Eye, EyeOff, Shield, User } from "lucide-react";

export default function UserAdminForm({
  form,
  setForm,
  roles,
  departments,
  showPassword = false,
  disableProfile = false,
  disableAssign = false,
}) {
  const [revealPassword, setRevealPassword] = useState(false);

  return (
    <>
      <section className="ind-card">
        <div className="ind-section-head">
          <h2 className="ind-section-title">
            <User size={16} strokeWidth={2.2} /> Informations personnelles
          </h2>
          <p className="ind-section-desc">Identité et coordonnées de connexion.</p>
        </div>
        <div className="ind-form-grid">
          <div className="ind-field">
            <label htmlFor="user-username">Identifiant (connexion)</label>
            <input
              id="user-username"
              autoComplete="username"
              value={form.username}
              onChange={(e) => setForm((s) => ({ ...s, username: e.target.value }))}
              required
              disabled={disableProfile}
            />
          </div>
          <div className="ind-field">
            <label htmlFor="user-fullname">Nom complet</label>
            <input
              id="user-fullname"
              value={form.full_name}
              onChange={(e) => setForm((s) => ({ ...s, full_name: e.target.value }))}
              placeholder="Optionnel"
              disabled={disableProfile}
            />
          </div>
          <div className="ind-field ind-field-full">
            <label htmlFor="user-email">Adresse e-mail</label>
            <input
              id="user-email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
              required
              disabled={disableProfile}
            />
          </div>
          {showPassword ? (
            <div className="ind-field ind-field-full">
              <label htmlFor="user-password">Mot de passe</label>
              <div className="ind-password-wrap">
                <input
                  id="user-password"
                  type={revealPassword ? "text" : "password"}
                  minLength={12}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
                  required
                />
                <button
                  type="button"
                  className="ind-password-toggle"
                  aria-label={revealPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  onClick={() => setRevealPassword((v) => !v)}
                >
                  {revealPassword ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
                </button>
              </div>
              <p className="ind-field-help">
                Minimum 12 caractères, avec majuscule, minuscule, chiffre et caractère spécial. À la
                première connexion, l&apos;utilisateur devra en choisir un nouveau.
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="ind-card">
        <div className="ind-section-head">
          <h2 className="ind-section-title">
            <Shield size={16} strokeWidth={2.2} /> Rôle et affectation
          </h2>
          <p className="ind-section-desc">Permissions système et département de rattachement.</p>
        </div>
        <div className="ind-form-grid">
          <div className="ind-field">
            <label htmlFor="user-role">Rôle système</label>
            <select
              id="user-role"
              value={form.role_id}
              onChange={(e) => setForm((s) => ({ ...s, role_id: e.target.value }))}
              required
              disabled={disableAssign}
            >
              <option value="">Sélectionnez un rôle</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="ind-field">
            <label htmlFor="user-dept">Département</label>
            <select
              id="user-dept"
              value={form.department_id}
              onChange={(e) => setForm((s) => ({ ...s, department_id: e.target.value }))}
              required
              disabled={disableAssign}
            >
              <option value="">Sélectionnez un département</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </>
  );
}
