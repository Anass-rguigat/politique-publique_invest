import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import { loadAdminLookups } from "../_shared/adminLookups";
import FicheForm, {
  availableParentOptions,
  emptyFicheForm,
  ficheFormToPayload,
  recordToFicheForm,
  validateFicheForm,
} from "./FicheForm";

export default function FicheEditPage({
  title,
  endpoint,
  basePath,
  parentField,
  parentLabel,
  parentLookup,
}) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => emptyFicheForm(parentField));
  const [options, setOptions] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, lk] = await Promise.all([
        apiFetch(`/admin/donnees/${endpoint}`),
        loadAdminLookups(),
      ]);
      const rows = Array.isArray(list) ? list : [];
      const row = rows.find((x) => String(x.id) === String(id));
      if (!row) {
        setError("Fiche introuvable.");
        setOptions([]);
        return;
      }
      const currentParentId = row[parentField];
      setOptions(
        availableParentOptions(lk[parentLookup] || [], rows, parentField, currentParentId)
      );
      setForm(recordToFicheForm(row, parentField));
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Chargement impossible."));
    } finally {
      setLoading(false);
    }
  }, [endpoint, id, parentField, parentLookup]);

  useEffect(() => {
    load();
  }, [load]);

  async function onSubmit(e) {
    e.preventDefault();
    const fe = validateFicheForm(form, parentField, parentLabel);
    setErrors(fe);
    if (Object.keys(fe).length) return;
    setBusy(true);
    setError("");
    try {
      await apiFetch(`/admin/donnees/${endpoint}/${id}`, {
        method: "PUT",
        body: JSON.stringify(ficheFormToPayload(form, parentField)),
      });
      navigate(`${basePath}/${id}`, { replace: true });
    } catch (err) {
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
          <Link to={`${basePath}/${id}`} className="ind-back">
            ← Fiche
          </Link>
          <h1 className="ind-title">Modifier la fiche</h1>
          <p className="ind-sub">
            {form.title || title} — les {parentLabel.toLowerCase()}s déjà liés à
            une autre fiche n’apparaissent pas.
          </p>
        </div>
      </header>

      {error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {error}
        </div>
      ) : null}

      <form className="ind-card" onSubmit={onSubmit} noValidate>
        <FicheForm
          form={form}
          setForm={setForm}
          parentField={parentField}
          parentLabel={parentLabel}
          parentOptions={options}
          parentEmptyLabel={`Aucun ${parentLabel.toLowerCase()} disponible`}
          busy={busy}
          errors={errors}
        />
        <div className="ind-form-actions">
          <Link to={`${basePath}/${id}`} className="ind-btn ind-btn-ghost">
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
