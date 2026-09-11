import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { apiFetch } from "../../../admin/api";
import { getUserFacingErrorMessage } from "../../../admin/userFacingErrors";
import ConfirmDialog from "../users/ConfirmDialog";
import { loadAdminLookups } from "../_shared/adminLookups";
import { CHIFFRES_BASE, groupChiffresByRegion } from "./RegionChiffresListPage";

const PAGE_TYPE = "REGION_EN_CHIFFRES";

function emptyStat(extra = {}) {
  return { id: null, label: "", value: "", published: true, ...extra };
}

async function syncRegionStats(regionId, stats, previousIds) {
  const savedIds = [];
  const filled = (stats || []).filter((s) => (s.label || "").trim() || (s.value || "").trim());
  for (const s of filled) {
    const payload = {
      pageType: PAGE_TYPE,
      regionId,
      title: (s.label || "").trim(),
      value1: (s.value || "").trim(),
      published: s.published !== false,
    };
    const saved = s.id
      ? await apiFetch(`/admin/donnees/sections-page/${s.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        })
      : await apiFetch("/admin/donnees/sections-page", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    savedIds.push(String(saved.id));
  }
  for (const id of previousIds || []) {
    if (id && !savedIds.includes(String(id))) {
      await apiFetch(`/admin/donnees/sections-page/${id}`, { method: "DELETE" });
    }
  }
  return savedIds;
}

function StatsEditor({ stats, setStats, busy }) {
  const add = () => setStats((prev) => [...prev, emptyStat()]);
  const remove = (idx) => {
    setStats((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== idx)));
  };
  const patch = (idx, key, value) => {
    setStats((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [key]: value };
      return next;
    });
  };

  return (
    <div className="cms-chiffres-stats">
      {stats.map((s, idx) => (
        <div key={s.id || `new-${idx}`} className="cms-chiffres-stat-row">
          <label className="ind-field">
            <span className="ind-label">Libellé</span>
            <input
              className="ind-input"
              value={s.label}
              disabled={busy}
              placeholder="Ex. PIB régional"
              onChange={(e) => patch(idx, "label", e.target.value)}
            />
          </label>
          <label className="ind-field">
            <span className="ind-label">Valeur</span>
            <input
              className="ind-input"
              value={s.value}
              disabled={busy}
              placeholder="Ex. 12 %"
              onChange={(e) => patch(idx, "value", e.target.value)}
            />
          </label>
          <button
            type="button"
            className="p1l-iconbtn is-danger cms-chiffres-remove"
            title="Retirer"
            aria-label="Retirer"
            disabled={busy || stats.length <= 1}
            onClick={() => remove(idx)}
          >
            <Trash2 size={14} />
          </button>
        </div>
      ))}
      <button type="button" className="p1l-btn p1l-btn-ghost" disabled={busy} onClick={add}>
        <Plus size={14} /> Ajouter un indicateur
      </button>
    </div>
  );
}

export function RegionChiffresNewPage() {
  const navigate = useNavigate();
  const [regionOptions, setRegionOptions] = useState([]);
  const [existingIds, setExistingIds] = useState(new Set());
  const [regionId, setRegionId] = useState("");
  const [stats, setStats] = useState([emptyStat()]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const [lk, data] = await Promise.all([
          loadAdminLookups(),
          apiFetch("/admin/donnees/sections-page"),
        ]);
        const groups = groupChiffresByRegion(Array.isArray(data) ? data : [], lk || {});
        setExistingIds(new Set(groups.map((g) => g.regionId)));
        setRegionOptions(lk.regions || []);
      } catch (e) {
        setError(getUserFacingErrorMessage(e, "Chargement impossible."));
      }
    })();
  }, []);

  const available = regionOptions.filter((o) => !existingIds.has(String(o.id)));

  async function onSubmit(e) {
    e.preventDefault();
    if (!regionId) {
      setError("Choisissez une région.");
      return;
    }
    const filled = stats.filter((s) => (s.label || "").trim() || (s.value || "").trim());
    if (!filled.length) {
      setError("Ajoutez au moins un libellé ou une valeur.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await syncRegionStats(regionId, stats, []);
      navigate(`${CHIFFRES_BASE}/${regionId}`, { replace: true });
    } catch (err) {
      setError(getUserFacingErrorMessage(err, "Enregistrement impossible."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to={CHIFFRES_BASE} className="ind-back">
            ← Région en chiffres
          </Link>
          <h1 className="ind-title">Nouvelle région</h1>
          <p className="ind-sub">Sélectionnez la région puis ajoutez autant d’indicateurs que nécessaire.</p>
        </div>
      </header>

      {error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {error}
        </div>
      ) : null}

      <form className="ind-card" onSubmit={onSubmit} noValidate>
        <label className="ind-field ind-field-full">
          <span className="ind-label">
            Région <em>*</em>
          </span>
          <select
            className="ind-input"
            value={regionId}
            disabled={busy}
            onChange={(e) => setRegionId(e.target.value)}
            required
          >
            <option value="" disabled>
              {available.length ? "Choisir…" : "Toutes les régions ont déjà des chiffres"}
            </option>
            {available.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>

        <div className="ind-section-head ind-field-full">
          <div className="ind-section-title">Indicateurs (libellé + valeur)</div>
        </div>
        <StatsEditor stats={stats} setStats={setStats} busy={busy} />

        <div className="ind-form-actions">
          <Link to={CHIFFRES_BASE} className="ind-btn ind-btn-ghost">
            Annuler
          </Link>
          <button type="submit" className="ind-btn ind-btn-ok" disabled={busy || !available.length}>
            {busy ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function RegionChiffresEditPage() {
  const { regionId } = useParams();
  const navigate = useNavigate();
  const [regionLabel, setRegionLabel] = useState("");
  const [stats, setStats] = useState([emptyStat()]);
  const [previousIds, setPreviousIds] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [data, lk] = await Promise.all([
        apiFetch("/admin/donnees/sections-page"),
        loadAdminLookups(),
      ]);
      const groups = groupChiffresByRegion(Array.isArray(data) ? data : [], lk || {});
      const g = groups.find((x) => String(x.regionId) === String(regionId));
      if (!g) {
        setError("Région introuvable.");
        return;
      }
      setRegionLabel(g.regionLabel);
      setStats(g.stats.length ? g.stats.map((s) => ({ ...s })) : [emptyStat()]);
      setPreviousIds(g.stats.map((s) => s.id).filter(Boolean));
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Chargement impossible."));
    } finally {
      setLoading(false);
    }
  }, [regionId]);

  useEffect(() => {
    load();
  }, [load]);

  async function onSubmit(e) {
    e.preventDefault();
    const filled = stats.filter((s) => (s.label || "").trim() || (s.value || "").trim());
    if (!filled.length) {
      setError("Ajoutez au moins un indicateur.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await syncRegionStats(regionId, stats, previousIds);
      navigate(`${CHIFFRES_BASE}/${regionId}`, { replace: true });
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
          <Link to={`${CHIFFRES_BASE}/${regionId}`} className="ind-back">
            ← Fiche chiffres
          </Link>
          <h1 className="ind-title">Modifier les chiffres</h1>
          <p className="ind-sub">{regionLabel}</p>
        </div>
      </header>

      {error ? (
        <div className="ind-banner ind-banner-err" role="alert">
          {error}
        </div>
      ) : null}

      <form className="ind-card" onSubmit={onSubmit} noValidate>
        <div className="ind-section-head">
          <div className="ind-section-title">Indicateurs (libellé + valeur)</div>
        </div>
        <StatsEditor stats={stats} setStats={setStats} busy={busy} />
        <div className="ind-form-actions">
          <Link to={`${CHIFFRES_BASE}/${regionId}`} className="ind-btn ind-btn-ghost">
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

export function RegionChiffresDetailPage() {
  const { regionId } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [data, lk] = await Promise.all([
        apiFetch("/admin/donnees/sections-page"),
        loadAdminLookups(),
      ]);
      const groups = groupChiffresByRegion(Array.isArray(data) ? data : [], lk || {});
      const g = groups.find((x) => String(x.regionId) === String(regionId));
      if (!g) {
        setError("Région introuvable.");
        setGroup(null);
        return;
      }
      setGroup(g);
    } catch (e) {
      setError(getUserFacingErrorMessage(e, "Chargement impossible."));
      setGroup(null);
    } finally {
      setLoading(false);
    }
  }, [regionId]);

  useEffect(() => {
    load();
  }, [load]);

  async function confirmDelete() {
    if (!group?.stats?.length) return;
    setDeleting(true);
    try {
      for (const s of group.stats) {
        if (s.id) await apiFetch(`/admin/donnees/sections-page/${s.id}`, { method: "DELETE" });
      }
      navigate(CHIFFRES_BASE, { replace: true });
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

  if (!group) {
    return (
      <div className="ind-page">
        <Link to={CHIFFRES_BASE} className="ind-back">
          ← Région en chiffres
        </Link>
        <div className="ind-banner ind-banner-err" role="alert">
          {error || "Région introuvable."}
        </div>
      </div>
    );
  }

  return (
    <div className="ind-page">
      <header className="ind-header">
        <div>
          <Link to={CHIFFRES_BASE} className="ind-back">
            ← Région en chiffres
          </Link>
          <h1 className="ind-title">{group.regionLabel}</h1>
          <p className="ind-sub">{group.stats.length} indicateur(s)</p>
        </div>
        <div className="ind-header-actions">
          <Link to={`${CHIFFRES_BASE}/${regionId}/edit`} className="ind-btn ind-btn-ok">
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
        <h2 className="ind-card-title">Indicateurs</h2>
        {group.stats.length === 0 ? (
          <p className="ind-muted">Aucun indicateur.</p>
        ) : (
          <dl className="ind-dl">
            {group.stats.map((s) => (
              <div key={s.id || s.label} className="ind-dl-row">
                <dt>{s.label || "—"}</dt>
                <dd>{s.value || "—"}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <ConfirmDialog
        open={deleteOpen}
        title="Supprimer les chiffres de cette région ?"
        description={
          <>
            Tous les indicateurs de <strong>{group.regionLabel}</strong> seront définitivement
            supprimés.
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
