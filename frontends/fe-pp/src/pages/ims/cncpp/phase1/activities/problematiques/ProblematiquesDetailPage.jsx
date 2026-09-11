import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  History,
  Pencil,
  RefreshCw,
  RotateCcw,
  Target,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canDecideCncppSubmission, canEditCncppSubmission, canRestoreCncppSubmission } from "../../../../../../ims/access";
import { StatusBadge, AuthorCell } from "../_shared/Phase1ListPage";
import { STATUSES } from "../risques/mockData";
import {
  decisionPhase1Submission,
  getPhase1Submission,
  getPolitiquePublique,
  restorePhase1Submission,
} from "../../../../../../ims/phase1Api";
import { isoToFrDate } from "../_shared/phase1Dates";
import { phase1DetailDisplayPayload, phase1PolicyDisplayTitle } from "../_shared/phase1DetailViewPrimitives";
import { politiqueIdFromCncppDetail } from "../_shared/cncppDetailEditNav";
import { writeStandaloneProblematiquesDraft } from "../validationProblematiquesBridge";
import CncppWorkflowActions, { CncppRejectionBanner } from "../../../_shared/CncppWorkflowActions";
import ProblematiquesDetailView from "./ProblematiquesDetailView";
import '../../../_shared/activity/cncppActivityPages.css';

const ACTION_META = {
  created: { label: "Création", color: "#0369a1", bg: "#e0f2fe", icon: CircleDot },
  updated: { label: "Modification", color: "#7c2d12", bg: "#ffedd5", icon: Pencil },
  validated: { label: "Validation", color: "#166534", bg: "#dcfce7", icon: CheckCircle2 },
  rejected: { label: "Rejet", color: "#b91c1c", bg: "#fee2e2", icon: XCircle },
  deleted: { label: "Suppression", color: "#0f172a", bg: "#f1f5f9", icon: RefreshCw },
  restored: { label: "Restauration", color: "#0f766e", bg: "#ccfbf1", icon: RefreshCw },
};

export default function ProblematiquesDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const canEdit = canEditCncppSubmission(user, detail);
  const [politiqueHydrated, setPolitiqueHydrated] = useState(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setPolitiqueHydrated(null);
    try {
      const d = await getPhase1Submission("problematiques", id);
      setDetail(d);
    } catch (e) {
      toast.error(e.message || "Chargement impossible");
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const detailForDisplay = useMemo(() => {
    if (!detail) return null;
    if (detail.politique) return detail;
    if (politiqueHydrated) return { ...detail, politique: politiqueHydrated };
    return detail;
  }, [detail, politiqueHydrated]);

  useEffect(() => {
    if (detail?.politique) {
      setPolitiqueHydrated(null);
      return;
    }
    const rawPid =
      detail?.politique_publique_id ??
      detail?.politiquePubliqueId ??
      detail?.payload?.politiquePubliqueId;
    const pid = rawPid != null && rawPid !== "" ? Number(rawPid) : NaN;
    if (!detail || Number.isNaN(pid)) return;
    let cancelled = false;
    (async () => {
      try {
        const row = await getPolitiquePublique(pid, { archivedOk: true });
        if (cancelled || !row) return;
        setPolitiqueHydrated({
          id: row.id,
          title: row.title,
          policyMeta:
            row.policyMeta &&
            typeof row.policyMeta === "object" &&
            !Array.isArray(row.policyMeta)
              ? row.policyMeta
              : {},
        });
      } catch {
        /* accès refusé ou fiche absente */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    detail?.id,
    detail?.politique,
    detail?.politique_publique_id,
    detail?.politiquePubliqueId,
    detail?.payload?.politiquePubliqueId,
  ]);

  const openEditForm = useCallback(() => {
    if (!canEdit || !detail) return;
    const pid = politiqueIdFromCncppDetail(detail);
    if (pid == null) {
      toast.error("Politique publique manquante sur cette fiche.");
      return;
    }
    writeStandaloneProblematiquesDraft(pid, {
      contenu: detail.payload?.contenu,
      existingSubmissionId: detail.id,
    });
    navigate("/ims/cncpp/phase1/problematiques", {
      state: { resumePolitiquePubliqueId: pid },
    });
  }, [canEdit, detail, navigate]);

  useEffect(() => {
    if (searchParams.get("edit") !== "1" || !detail || loading) return;
    if (!canEdit) {
      const next = new URLSearchParams(searchParams);
      next.delete("edit");
      setSearchParams(next, { replace: true });
      return;
    }
    openEditForm();
    const next = new URLSearchParams(searchParams);
    next.delete("edit");
    setSearchParams(next, { replace: true });
  }, [searchParams, detail, loading, canEdit, openEditForm, setSearchParams]);

  const orderedHistory = useMemo(() => {
    const h = detail?.payload?.history;
    if (!Array.isArray(h)) return [];
    return [...h].reverse();
  }, [detail?.payload?.history]);

  const canDecide = detail && canDecideCncppSubmission(user, detail);
  const canRestore = canRestoreCncppSubmission(user);
  const archived = Boolean(detail?.is_archived);

  const policyTitle = useMemo(() => phase1PolicyDisplayTitle(detailForDisplay), [detailForDisplay]);

  const handleRestore = async () => {
    try {
      await restorePhase1Submission("problematiques", id);
      await load();
      toast.success("Saisie restaurée");
    } catch (e) {
      toast.error(e.message || "Restauration impossible");
    }
  };
  const decide = async (status, rejectionReason) => {
    try {
      const updated = await decisionPhase1Submission("problematiques", id, status, rejectionReason);
      setDetail(updated);
      toast.success(status === "validated" ? "Validée" : "Rejetée");
    } catch (e) {
      toast.error(e.message || "Action impossible");
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>Chargement…</div>
    );
  }

  if (!detail) {
    return (
      <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>
        <Link to="/ims/cncpp/phase1">← Phase 1</Link>
        <p>Saisie introuvable.</p>
      </div>
    );
  }

  return (
    <div className="ind-detail">
<Link to="/ims/cncpp/phase1" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour Phase 1
      </Link>

      {detail.status === "rejected" ? (
        <CncppRejectionBanner reason={detail.rejection_reason} canEdit={canEdit} />
      ) : null}

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <Target size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">{detail.publicId}</div>
            <h1 className="ind-title">{policyTitle || detail.publicId || "Problématiques et objectifs"}</h1>
            <p className="p1-detail-kicker">Étape 1.1.1 · fiche de synthèse</p>
            <div className="ind-status-row">
              <StatusBadge status={detail.status} statuses={STATUSES} />
              {archived ? (
                <span className="ind-archived-pill">Supprimée</span>
              ) : null}
            </div>
          </div>
        </div>
        <div className="ind-header-actions">
          {archived && canRestore ? (
            <button type="button" className="ind-btn ind-btn-ok" onClick={handleRestore}>
              <RotateCcw size={16} strokeWidth={2.2} /> Restaurer
            </button>
          ) : null}

          {!archived && canEdit ? (
            <button type="button" className="ind-btn ind-btn-ghost" onClick={openEditForm}>
              <Pencil size={15} strokeWidth={2.2} /> Modifier
            </button>
          ) : null}
          {!archived ? (
            <CncppWorkflowActions
              canDecide={canDecide}
              canPublish={false}
              status={detail.status}
              onDecide={decide}
            />
          ) : null}
        </div>
      </div>

      <section className="ind-card ind-meta-bar">
        <div className="ind-meta-row">
          <User size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Saisie par</span>
            <div className="ind-meta-value">
              <AuthorCell name={detail.author} />
            </div>
          </div>
        </div>
        <div className="ind-meta-row">
          <RefreshCw size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Département</span>
            <div className="ind-meta-value">{detail.department}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Création</span>
            <div className="ind-meta-value">{isoToFrDate(detail.created_at)}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Mise à jour</span>
            <div className="ind-meta-value">
              {detail.updated_at ? isoToFrDate(detail.updated_at) : "—"}
            </div>
          </div>
        </div>
      </section>

      <ProblematiquesDetailView
        payload={phase1DetailDisplayPayload(detailForDisplay)}
        politiqueShowHeader={false}
      />

      <section className="ind-card ind-history">
        <div className="ind-section-head">
          <h2 className="ind-section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <History size={16} strokeWidth={2.2} /> Historique
          </h2>
        </div>
        {orderedHistory.length === 0 ? (
          <p className="ind-text" style={{ color: "#64748b" }}>
            Aucun événement.
          </p>
        ) : (
          <ol className="ind-timeline">
            {orderedHistory.map((evt) => {
              const meta = ACTION_META[evt.action] || ACTION_META.updated;
              const Icon = meta.icon;
              return (
                <li key={evt.id} className="ind-tl-item">
                  <div className="ind-tl-iconwrap" style={{ background: meta.bg, color: meta.color }}>
                    <Icon size={14} strokeWidth={2.4} />
                  </div>
                  <div className="ind-tl-content">
                    <div className="ind-tl-row">
                      <span className="p1l-badge" style={{ background: meta.bg, color: meta.color }}>
                        {meta.label}
                      </span>
                      <span className="ind-tl-actor">
                        par <strong>{evt.actor}</strong>
                        {evt.actorDept && evt.actorDept !== "—" ? (
                          <> · <span style={{ color: "#64748b" }}>{evt.actorDept}</span></>
                        ) : null}
                      </span>
                      <span className="ind-tl-time">{evt.timestamp}</span>
                    </div>
                    {evt.summary ? <div className="ind-tl-summary">{evt.summary}</div> : null}
                    {evt.changes?.length ? (
                      <ul className="ind-tl-changes">
                        {evt.changes.map((c, idx) => (
                          <li key={idx}>
                            <span className="ind-tl-field">{c.field}</span>
                            <span className="ind-tl-diff">
                              <span className="ind-tl-before">{String(c.before) || "(vide)"}</span>
                              <ChevronRight size={12} strokeWidth={2.4} />
                              <span className="ind-tl-after">{String(c.after) || "(vide)"}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="ind-footer">
        <button type="button" className="ind-btn ind-btn-ghost" onClick={() => navigate(-1)}>
          Retour
        </button>
      </div>
    </div>
  );
}
