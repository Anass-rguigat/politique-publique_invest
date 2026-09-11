import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import ConfirmDialog from "../users/ConfirmDialog";
import EntityFormFields from "../donnees/EntityFormFields";
import {
  buildParcoursPayload,
  fetchParcoursItem,
  loadParcoursLookups,
  prepareParcoursForm,
  syncScenarioSteps,
} from "./parcoursApiHelpers";
import { deleteParcoursResource } from "./parcoursHelpers";
import "../../../styles/admin-entity.css";

const NO_LOOKUPS = Object.freeze([]);

function useParcoursLookupKeys(configLookups) {
  return useMemo(
    () => (Array.isArray(configLookups) && configLookups.length ? configLookups : NO_LOOKUPS),
    [configLookups]
  );
}

function normalizeSteps(raw = []) {
  return (raw || []).map((s, i) => ({
    key: s.id != null ? `id-${s.id}` : `tmp-${i}-${s.authorizationId}`,
    id: s.id ?? null,
    authorizationId: s.authorizationId != null ? String(s.authorizationId) : "",
    stepOrder: Number(s.stepOrder) || i + 1,
    authorizationName: s.authorizationName || s.name || "",
    durationDays: s.durationDays ?? null,
  }));
}

/** Assign authorizations to a scenario (order only — duration comes from the authorization). */
function ScenarioStepsEditor({ steps, onChange, authorizations, busy = false }) {
  const [draft, setDraft] = useState({ authorizationId: "", stepOrder: (steps?.length || 0) + 1 });
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    setDraft((d) => ({ ...d, stepOrder: (steps?.length || 0) + 1 }));
  }, [steps?.length]);

  function authLabel(id) {
    const a = (authorizations || []).find((x) => String(x.id) === String(id));
    return a?.label || a?.name || `Autorisation #${id}`;
  }

  function authDuration(id) {
    const a = (authorizations || []).find((x) => String(x.id) === String(id));
    return a?.durationDays ?? null;
  }

  function addStep(e) {
    e.preventDefault();
    setLocalError("");
    if (!draft.authorizationId) {
      setLocalError("Choisissez une autorisation.");
      return;
    }
    const order = Number(draft.stepOrder) || (steps.length + 1);
    if (steps.some((s) => Number(s.stepOrder) === order)) {
      setLocalError("Cet ordre d’étape est déjà utilisé.");
      return;
    }
    if (steps.some((s) => String(s.authorizationId) === String(draft.authorizationId))) {
      setLocalError("Cette autorisation est déjà assignée.");
      return;
    }
    onChange([
      ...steps,
      {
        key: `tmp-${Date.now()}`,
        id: null,
        authorizationId: String(draft.authorizationId),
        stepOrder: order,
        authorizationName: authLabel(draft.authorizationId),
        durationDays: authDuration(draft.authorizationId),
      },
    ]);
    setDraft({ authorizationId: "", stepOrder: steps.length + 2 });
  }

  function removeStep(key) {
    const next = steps.filter((s) => s.key !== key).map((s, i) => ({ ...s, stepOrder: i + 1 }));
    onChange(next);
  }

  function moveStep(key, dir) {
    const idx = steps.findIndex((s) => s.key === key);
    if (idx < 0) return;
    const j = idx + dir;
    if (j < 0 || j >= steps.length) return;
    const next = [...steps];
    [next[idx], next[j]] = [next[j], next[idx]];
    onChange(next.map((s, i) => ({ ...s, stepOrder: i + 1 })));
  }

  return (
    <div className="ind-field-full" style={{ marginTop: 8 }}>
      <div className="ind-section-head">
        <div className="ind-section-title">Autorisations du scénario</div>
        <p className="ind-muted" style={{ margin: "4px 0 0" }}>
          Assignez les autorisations et leur ordre. La durée est celle définie sur chaque autorisation.
        </p>
      </div>

      {localError ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {localError}
        </div>
      ) : null}

      {(steps || []).length === 0 ? (
        <p className="ind-muted">Aucune autorisation assignée.</p>
      ) : (
        <ol style={{ margin: "0 0 1rem", paddingLeft: "1.2rem", lineHeight: 1.7 }}>
          {steps
            .slice()
            .sort((a, b) => a.stepOrder - b.stepOrder)
            .map((s) => (
              <li key={s.key} style={{ marginBottom: 10 }}>
                <strong>
                  {String(s.stepOrder).padStart(2, "0")} — {s.authorizationName || authLabel(s.authorizationId)}
                </strong>{" "}
                <span className="ind-muted">
                  ({s.durationDays ?? authDuration(s.authorizationId) ?? "?"} j)
                </span>
                <span style={{ marginLeft: 8 }}>
                  <button
                    type="button"
                    className="ind-btn ind-btn-ghost"
                    style={{ padding: "2px 8px", fontSize: 12 }}
                    disabled={busy}
                    onClick={() => moveStep(s.key, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="ind-btn ind-btn-ghost"
                    style={{ padding: "2px 8px", fontSize: 12 }}
                    disabled={busy}
                    onClick={() => moveStep(s.key, 1)}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    className="ind-btn ind-btn-ghost"
                    style={{ padding: "2px 8px", fontSize: 12 }}
                    disabled={busy}
                    onClick={() => removeStep(s.key)}
                  >
                    Retirer
                  </button>
                </span>
              </li>
            ))}
        </ol>
      )}

      <div className="ind-form-grid">
        <label className="ind-field ind-field-full">
          <span className="ind-label">Autorisation</span>
          <select
            className="ind-input"
            value={draft.authorizationId}
            disabled={busy}
            onChange={(e) => setDraft((d) => ({ ...d, authorizationId: e.target.value }))}
          >
            <option value="">Choisir…</option>
            {(authorizations || []).map((a) => (
              <option key={a.id} value={a.id}>
                {a.label}
              </option>
            ))}
          </select>
        </label>
        <label className="ind-field">
          <span className="ind-label">Ordre</span>
          <input
            className="ind-input"
            type="number"
            min={1}
            disabled={busy}
            value={draft.stepOrder}
            onChange={(e) => setDraft((d) => ({ ...d, stepOrder: e.target.value }))}
          />
        </label>
        <div className="ind-form-actions">
          <button type="button" className="ind-btn ind-btn-ok" disabled={busy} onClick={addStep}>
            Ajouter l’autorisation
          </button>
        </div>
      </div>
    </div>
  );
}

function ScenarioStepsReadonly({ steps }) {
  if (!steps?.length) {
    return (
      <div className="ind-card" style={{ marginTop: 16 }}>
        <div className="ind-section-head">
          <div className="ind-section-title">Autorisations du scénario</div>
        </div>
        <p className="ind-muted">Aucune autorisation assignée. Modifiez le scénario pour en ajouter.</p>
      </div>
    );
  }
  return (
    <div className="ind-card" style={{ marginTop: 16 }}>
      <div className="ind-section-head">
        <div className="ind-section-title">Autorisations du scénario</div>
      </div>
      <ol style={{ margin: 0, paddingLeft: "1.2rem", lineHeight: 1.7 }}>
        {steps
          .slice()
          .sort((a, b) => a.stepOrder - b.stepOrder)
          .map((s) => (
            <li key={s.id || s.key || s.stepOrder} style={{ marginBottom: 6 }}>
              <strong>
                {String(s.stepOrder).padStart(2, "0")} — {s.authorizationName || s.name}
              </strong>{" "}
              <span className="ind-muted">({s.durationDays ?? "?"} j)</span>
            </li>
          ))}
      </ol>
    </div>
  );
}

export function ParcoursNewPage(config) {
  const { title, basePath, resource, fields, emptyItem, hasSteps = false } = config;
  const lookupKeys = useParcoursLookupKeys(config.lookups);
  const navigate = useNavigate();
  const [form, setForm] = useState(() => emptyItem());
  const [steps, setSteps] = useState([]);
  const [lookups, setLookups] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setForm(emptyItem());
    setSteps([]);
    let cancelled = false;
    if (lookupKeys.length) {
      loadParcoursLookups(lookupKeys)
        .then((lk) => {
          if (!cancelled) setLookups(lk);
        })
        .catch(() => {});
    } else {
      setLookups({});
    }
    return () => {
      cancelled = true;
    };
  }, [resource, emptyItem, lookupKeys]);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = buildParcoursPayload(form, fields);
      const created = await apiFetch(`/admin/parcours/${resource}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (hasSteps && steps.length) {
        await syncScenarioSteps(created.id, steps, []);
      }
      navigate(`${basePath}/${created.id}`, { replace: true });
    } catch (err) {
      setError(getUserFacingErrorMessage(err, "Création impossible."));
    } finally {
      setBusy(false);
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
      {error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {error}
        </div>
      ) : null}
      <form className="ind-card" onSubmit={onSubmit} noValidate>
        <EntityFormFields
          fields={fields}
          form={form}
          onChange={(k, v) => setForm((f) => ({ ...f, [k]: v }))}
          lookups={lookups}
          busy={busy}
        />
        {hasSteps ? (
          <ScenarioStepsEditor
            steps={steps}
            onChange={setSteps}
            authorizations={lookups.authorizations || []}
            busy={busy}
          />
        ) : null}
        <div className="ind-form-actions">
          <Link to={basePath} className="ind-btn ind-btn-ghost">
            Annuler
          </Link>
          <button type="submit" className="ind-btn ind-btn-ok" disabled={busy}>
            {busy ? "Création…" : "Créer"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ParcoursEditPage(config) {
  const { title, basePath, resource, fields, emptyItem, hasGetById = true, hasSteps = false } = config;
  const lookupKeys = useParcoursLookupKeys(config.lookups);
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => emptyItem());
  const [steps, setSteps] = useState([]);
  const [initialSteps, setInitialSteps] = useState([]);
  const [lookups, setLookups] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [item, lk] = await Promise.all([
          fetchParcoursItem(resource, id, hasGetById),
          lookupKeys.length ? loadParcoursLookups(lookupKeys) : Promise.resolve({}),
        ]);
        if (cancelled) return;
        setLookups(lk || {});
        setForm(prepareParcoursForm(item, emptyItem));
        const normalized = normalizeSteps(item.steps || item.journeySteps || []);
        setSteps(normalized);
        setInitialSteps(normalized);
      } catch (e) {
        if (cancelled) return;
        setError(getUserFacingErrorMessage(e, "Chargement impossible."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [resource, id, hasGetById, emptyItem, lookupKeys]);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = buildParcoursPayload(form, fields);
      await apiFetch(`/admin/parcours/${resource}/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      if (hasSteps) {
        await syncScenarioSteps(id, steps, initialSteps);
      }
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
          <h1 className="ind-title">Modifier</h1>
          <p className="ind-sub">{form.name || form.excelCode || ""}</p>
        </div>
      </header>
      {error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {error}
        </div>
      ) : null}
      <form className="ind-card" onSubmit={onSubmit} noValidate>
        <EntityFormFields
          fields={fields}
          form={form}
          onChange={(k, v) => setForm((f) => ({ ...f, [k]: v }))}
          lookups={lookups}
          busy={busy}
        />
        {hasSteps ? (
          <ScenarioStepsEditor
            steps={steps}
            onChange={setSteps}
            authorizations={lookups.authorizations || []}
            busy={busy}
          />
        ) : null}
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

export function ParcoursDetailPage(config) {
  const {
    title,
    basePath,
    resource,
    fields,
    emptyItem,
    hasGetById = true,
    hasSteps = false,
    labelField = "name",
  } = config;
  const lookupKeys = useParcoursLookupKeys(config.lookups);
  const { id } = useParams();
  const navigate = useNavigate();
  const [row, setRow] = useState(null);
  const [lookups, setLookups] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [toggleOpen, setToggleOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const [item, lk] = await Promise.all([
          fetchParcoursItem(resource, id, hasGetById),
          lookupKeys.length ? loadParcoursLookups(lookupKeys) : Promise.resolve({}),
        ]);
        if (cancelled) return;
        setLookups(lk || {});
        setRow(prepareParcoursForm(item, emptyItem));
      } catch (e) {
        if (cancelled) return;
        setError(getUserFacingErrorMessage(e, "Chargement impossible."));
        setRow(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [resource, id, hasGetById, emptyItem, lookupKeys]);

  async function confirmDelete() {
    setBusy(true);
    const result = await deleteParcoursResource(`/admin/parcours/${resource}/${id}`);
    setBusy(false);
    if (result.blocked) {
      setBlocked(result.blocked);
      setDeleteOpen(false);
      return;
    }
    if (result.error) {
      setError(result.error);
      setDeleteOpen(false);
      return;
    }
    navigate(basePath, { replace: true });
  }

  async function confirmToggle() {
    if (!row) return;
    setBusy(true);
    try {
      const payload = buildParcoursPayload({ ...row, active: !row.active }, fields);
      const updated = await apiFetch(`/admin/parcours/${resource}/${id}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setRow(prepareParcoursForm(updated, emptyItem));
      setToggleOpen(false);
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Mise à jour impossible."));
      setToggleOpen(false);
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

  const label = row[labelField] || row.name || row.excelCode || id;

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to={basePath} className="ind-back">
            ← {title}
          </Link>
          <h1 className="ind-title">{label}</h1>
          <p className="ind-sub">
            {row.active ? "Actif" : "Inactif"}
            {config.description ? ` — ${config.description}` : ""}
          </p>
        </div>
        <div className="ind-header-actions">
          <button type="button" className="ind-btn ind-btn-ghost" onClick={() => setToggleOpen(true)}>
            {row.active ? "Désactiver" : "Activer"}
          </button>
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
      </div>

      {hasSteps ? <ScenarioStepsReadonly steps={row.steps || row.journeySteps || []} /> : null}

      <ConfirmDialog
        open={deleteOpen}
        title="Supprimer cet élément ?"
        description="Cette action est définitive si aucune dépendance n’existe."
        confirmLabel="Supprimer"
        busy={busy}
        busyLabel="Suppression…"
        danger
        onCancel={() => !busy && setDeleteOpen(false)}
        onConfirm={confirmDelete}
      />
      <ConfirmDialog
        open={toggleOpen}
        title={row.active ? "Désactiver ?" : "Activer ?"}
        description={`Confirmer le changement de statut pour « ${label} ».`}
        confirmLabel={row.active ? "Désactiver" : "Activer"}
        busy={busy}
        onCancel={() => !busy && setToggleOpen(false)}
        onConfirm={confirmToggle}
      />
      <ConfirmDialog
        open={Boolean(blocked)}
        title="Suppression impossible"
        description={blocked || ""}
        confirmLabel="OK"
        onCancel={() => setBlocked(null)}
        onConfirm={() => setBlocked(null)}
      />
    </div>
  );
}
