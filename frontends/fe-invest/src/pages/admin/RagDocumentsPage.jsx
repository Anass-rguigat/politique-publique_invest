import { useCallback, useEffect, useMemo, useState } from "react";
import { FileText, RefreshCw, Trash2, Upload } from "lucide-react";
import { apiFetch, apiUpload } from "../../admin/api";
import { adminToastError } from "../../admin/notify";

function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${(value / (1024 * 1024)).toFixed(1)} MB`;
}

export default function RagDocumentsPage() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/rag-documents");
      setDocuments(Array.isArray(data?.documents) ? data.documents : []);
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  const onUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;

    setUploading(true);
    setError("");
    setSuccess("");
    try {
      for (const file of files) {
        const form = new FormData();
        form.append("file", file);
        await apiUpload("/admin/rag-documents", form);
      }
      setSuccess("Documents indexes avec succes.");
      await loadDocuments();
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setUploading(false);
    }
  };

  const onDelete = async (documentId) => {
    const ok = window.confirm("Supprimer ce document de la base RAG ?");
    if (!ok) return;

    setDeletingId(documentId);
    setError("");
    setSuccess("");
    try {
      await apiFetch(`/admin/rag-documents/${encodeURIComponent(documentId)}`, { method: "DELETE" });
      setSuccess("Document supprime avec succes.");
      setDocuments((prev) => prev.filter((doc) => doc.document_id !== documentId));
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setDeletingId(null);
    }
  };

  const stats = useMemo(() => {
    const total = documents.length;
    const totalSize = documents.reduce((sum, doc) => sum + (Number(doc.size) || 0), 0);
    return { total, totalSize };
  }, [documents]);

  return (
    <div className="p1l-page">
      <div className="p1l-header">
        <div className="p1l-header-left">
          <div className="p1l-icon-box" style={{ background: "#ecfdf5", color: "#065f46" }}>
            <FileText size={26} strokeWidth={2} />
          </div>
          <div>
            <h1 className="p1l-title">Documents Assistant RAG</h1>
            <p className="p1l-subtitle">
              Cette page est reservee a l&apos;administration. Seuls les admins peuvent ajouter ou supprimer
              les fichiers utilises par l&apos;assistant public Invest Morocco.
            </p>
          </div>
        </div>
        <div className="p1l-header-actions">
          <button type="button" className="p1l-btn p1l-btn-ghost" onClick={() => loadDocuments()} disabled={loading}>
            <RefreshCw size={16} strokeWidth={2} />
            Actualiser
          </button>
          <label className="p1l-btn p1l-btn-primary" style={{ cursor: uploading ? "not-allowed" : "pointer" }}>
            <Upload size={16} strokeWidth={2} />
            {uploading ? "Import en cours..." : "Ajouter des documents"}
            <input
              type="file"
              multiple
              accept=".md,.txt,.html,.htm,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv"
              onChange={onUpload}
              disabled={uploading}
              style={{ display: "none" }}
            />
          </label>
        </div>
      </div>

      <div className="p1l-stats">
        <div className="p1l-stat">
          <div className="p1l-stat-label">Documents indexes</div>
          <div className="p1l-stat-value">{stats.total}</div>
          <span className="p1l-stat-dot" style={{ background: "#10b981" }} />
        </div>
        <div className="p1l-stat">
          <div className="p1l-stat-label">Taille totale</div>
          <div className="p1l-stat-value">{formatBytes(stats.totalSize)}</div>
          <span className="p1l-stat-dot" style={{ background: "#0f766e" }} />
        </div>
      </div>

      {error ? <div className="cms-alert cms-alert--error">{error}</div> : null}
      {success ? <div className="cms-alert cms-alert--success">{success}</div> : null}

      <div className="p1l-table-wrap">
        <div className="p1l-table-scroll">
          <table className="p1l-table">
            <thead>
              <tr>
                <th>Nom du fichier</th>
                <th>Type</th>
                <th>Taille</th>
                <th>Version</th>
                <th className="p1l-th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="p1l-empty">Chargement des documents...</td>
                </tr>
              ) : documents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p1l-empty">Aucun document indexe pour le moment.</td>
                </tr>
              ) : documents.map((doc) => (
                <tr key={doc.document_id}>
                  <td>
                    <div className="p1l-cell-title">{doc.filename}</div>
                    <div style={{ fontSize: "12px", color: "#94a3b8", marginTop: 4 }}>{doc.document_id}</div>
                  </td>
                  <td>{doc.content_type || "application/octet-stream"}</td>
                  <td>{formatBytes(doc.size)}</td>
                  <td style={{ fontFamily: "monospace", fontSize: "12px" }}>{doc.version_hash || "-"}</td>
                  <td>
                    <div className="p1l-actions">
                      <button
                        type="button"
                        className="p1l-iconbtn is-danger"
                        onClick={() => onDelete(doc.document_id)}
                        disabled={deletingId === doc.document_id}
                        title="Supprimer"
                      >
                        <Trash2 size={16} strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
