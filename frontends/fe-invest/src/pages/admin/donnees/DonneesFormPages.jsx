import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import { mediaUrl } from "../../../admin/media";
import ConfirmDialog from "../users/ConfirmDialog";
import EntityFormFields from "./EntityFormFields";
import {
  afterMutation,
  buildSavePayload,
  getItemLabel,
  loadEntityList,
  loadLookupsForForm,
  prepareFormFromItem,
} from "./entityHelpers";

function useEntityForm(config) {
  const {
    endpoint,
    fields,
    emptyItem,
    lockPageType,
    pageTypeFilter,
    idField = "id",
    labelField = "title",
  } = config;
  const [form, setForm] = useState(() => emptyItem());
  const [lookups, setLookups] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  return {
    form,
    setForm,
    lookups,
    setLookups,
    error,
    setError,
    busy,
    setBusy,
    onChange,
    endpoint,
    fields,
    emptyItem,
    lockPageType,
    pageTypeFilter,
    idField,
    labelField,
  };
}

export function DonneesNewPage(config) {
  const { title, basePath } = config;
  const navigate = useNavigate();
  const ctx = useEntityForm(config);

  useEffect(() => {
    void loadLookupsForForm().then(ctx.setLookups).catch(() => {});
    const base = config.emptyItem();
    if (config.lockPageType) base.pageType = config.lockPageType;
    ctx.setForm(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint]);

  async function onSubmit(e) {
    e.preventDefault();
    ctx.setBusy(true);
    ctx.setError("");
    try {
      const payload = buildSavePayload(ctx.form, config.fields, {
        lockPageType: config.lockPageType,
      });
      const created = await apiFetch(`/admin/donnees/${config.endpoint}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      afterMutation();
      navigate(`${basePath}/${created.id}`, { replace: true });
    } catch (err) {
      ctx.setError(getUserFacingErrorMessage(err, "Création impossible."));
    } finally {
      ctx.setBusy(false);
    }
  }

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to={basePath} className="ind-back">
            ← {title}
          </Link>
          <h1 className="ind-title">Nouvel élément</h1>
          <p className="ind-sub">{config.description || ""}</p>
        </div>
      </header>
      {ctx.error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {ctx.error}
        </div>
      ) : null}
      <form className="ind-card" onSubmit={onSubmit} noValidate>
        <EntityFormFields
          fields={config.fields}
          form={ctx.form}
          onChange={ctx.onChange}
          lookups={ctx.lookups}
          busy={ctx.busy}
        />
        <div className="ind-form-actions">
          <Link to={basePath} className="ind-btn ind-btn-ghost">
            Annuler
          </Link>
          <button type="submit" className="ind-btn ind-btn-ok" disabled={ctx.busy}>
            {ctx.busy ? "Création…" : "Créer"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function DonneesEditPage(config) {
  const { title, basePath, idField = "id" } = config;
  const { id } = useParams();
  const navigate = useNavigate();
  const ctx = useEntityForm(config);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    ctx.setError("");
    try {
      const [list, lk] = await Promise.all([
        loadEntityList(config.endpoint, config.pageTypeFilter),
        loadLookupsForForm(),
      ]);
      ctx.setLookups(lk || {});
      const row = list.find((x) => String(x[idField]) === String(id));
      if (!row) {
        ctx.setError("Élément introuvable.");
        return;
      }
      ctx.setForm(prepareFormFromItem(row, config.fields, config.emptyItem));
    } catch (e) {
      ctx.setError(getUserFacingErrorMessage(e, "Chargement impossible."));
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.endpoint, config.pageTypeFilter, id, idField]);

  useEffect(() => {
    load();
  }, [load]);

  async function onSubmit(e) {
    e.preventDefault();
    ctx.setBusy(true);
    ctx.setError("");
    try {
      const payload = buildSavePayload(ctx.form, config.fields, {
        lockPageType: config.lockPageType,
      });
      await apiFetch(`/admin/donnees/${config.endpoint}/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      afterMutation();
      navigate(`${basePath}/${id}`, { replace: true });
    } catch (err) {
      ctx.setError(getUserFacingErrorMessage(err, "Enregistrement impossible."));
    } finally {
      ctx.setBusy(false);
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
          <h1 className="ind-title">Modifier</h1>
          <p className="ind-sub">{getItemLabel(ctx.form, config.labelField)}</p>
        </div>
      </header>
      {ctx.error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {ctx.error}
        </div>
      ) : null}
      <form className="ind-card" onSubmit={onSubmit} noValidate>
        <EntityFormFields
          fields={config.fields}
          form={ctx.form}
          onChange={ctx.onChange}
          lookups={ctx.lookups}
          busy={ctx.busy}
        />
        <div className="ind-form-actions">
          <Link to={`${basePath}/${id}`} className="ind-btn ind-btn-ghost">
            Annuler
          </Link>
          <button type="submit" className="ind-btn ind-btn-ok" disabled={ctx.busy}>
            {ctx.busy ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function DonneesDetailPage(config) {
  const { title, basePath, idField = "id", fields } = config;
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
        loadEntityList(config.endpoint, config.pageTypeFilter),
        loadLookupsForForm(),
      ]);
      setLookups(lk || {});
      const found = list.find((x) => String(x[idField]) === String(id));
      if (!found) {
        setError("Élément introuvable.");
        setRow(null);
        return;
      }
      setRow(prepareFormFromItem(found, fields, config.emptyItem));
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Chargement impossible."));
      setRow(null);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, config.pageTypeFilter, config.emptyItem, fields, id, idField]);

  useEffect(() => {
    load();
  }, [load]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await apiFetch(`/admin/donnees/${config.endpoint}/${id}`, { method: "DELETE" });
      afterMutation();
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
          {error || "Élément introuvable."}
        </div>
      </div>
    );
  }

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to={basePath} className="ind-back">
            ← {title}
          </Link>
          <h1 className="ind-title">{getItemLabel(row, config.labelField)}</h1>
          <p className="ind-sub">{config.description || ""}</p>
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
        <EntityFormFields fields={fields} form={row} onChange={() => {}} lookups={lookups} readOnly />
        {/* Quick image/file links for detail readability */}
        {(fields || [])
          .filter((f) => f.type === "file" || f.type === "image")
          .map((f) => {
            const pathKey = f.pathKey || f.key;
            const val = row[pathKey];
            if (!val) return null;
            return (
              <p key={`link-${f.key}`} className="ind-muted" style={{ marginTop: 8 }}>
                <a href={mediaUrl(val)} target="_blank" rel="noopener noreferrer">
                  Ouvrir {f.label}
                </a>
              </p>
            );
          })}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Supprimer cet élément ?"
        description="Cette action est définitive."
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
