import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import { loadAdminLookups } from "../_shared/adminLookups";
import FicheForm, {
  availableParentOptions,
  emptyFicheForm,
  ficheFormToPayload,
  validateFicheForm,
} from "./FicheForm";

export default function FicheNewPage({
  title,
  endpoint,
  basePath,
  parentField,
  parentLabel,
  parentLookup,
}) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => emptyFicheForm(parentField));
  const [options, setOptions] = useState([]);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const [lk, list] = await Promise.all([
          loadAdminLookups(),
          apiFetch(`/admin/donnees/${endpoint}`),
        ]);
        setOptions(
          availableParentOptions(lk[parentLookup] || [], list, parentField)
        );
      } catch (e) {
        setError(getUserFacingErrorMessage(e, "Chargement impossible."));
        setOptions([]);
      } finally {
        setLoaded(true);
      }
    })();
  }, [endpoint, parentField, parentLookup]);

  async function onSubmit(e) {
    e.preventDefault();
    const fe = validateFicheForm(form, parentField, parentLabel);
    setErrors(fe);
    if (Object.keys(fe).length) return;
    setBusy(true);
    setError("");
    try {
      const created = await apiFetch(`/admin/donnees/${endpoint}`, {
        method: "POST",
        body: JSON.stringify(ficheFormToPayload(form, parentField)),
      });
      navigate(`${basePath}/${created.id}`, { replace: true });
    } catch (err) {
      setError(getUserFacingErrorMessage(err, "Création impossible."));
    } finally {
      setBusy(false);
    }
  }

  const emptyLabel = loaded
    ? `Tous les ${parentLabel.toLowerCase()}s ont déjà une fiche`
    : "Chargement…";

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to={basePath} className="ind-back">
            ← {title}
          </Link>
          <h1 className="ind-title">Nouvelle fiche</h1>
          <p className="ind-sub">
            Renseigner le contenu public et le lien {parentLabel.toLowerCase()}.
            Un {parentLabel.toLowerCase()} ne peut avoir qu’une seule fiche.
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
          parentEmptyLabel={emptyLabel}
          busy={busy}
          errors={errors}
        />
        <div className="ind-form-actions">
          <Link to={basePath} className="ind-btn ind-btn-ghost">
            Annuler
          </Link>
          <button
            type="submit"
            className="ind-btn ind-btn-ok"
            disabled={busy || (loaded && options.length === 0)}
          >
            {busy ? "Création…" : "Créer la fiche"}
          </button>
        </div>
      </form>
    </div>
  );
}
