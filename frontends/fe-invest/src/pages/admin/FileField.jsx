import { useRef, useState } from "react";
import { FileText, Trash2, Upload } from "lucide-react";
import { mediaUrl, mediaUploadError, uploadMediaDocument } from "../../admin/media";

export default function FileField({ label = "Document", value = "", onChange, disabled = false }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const fileName = value ? value.split("/").pop() : "";
  const fileUrl = value ? mediaUrl(value) : "";

  const pickFile = () => {
    if (!disabled && !uploading) inputRef.current?.click();
  };

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const uploaded = await uploadMediaDocument(file);
      onChange({ path: uploaded.path, url: uploaded.url });
    } catch (err) {
      setError(mediaUploadError(err));
    } finally {
      setUploading(false);
    }
  };

  const clearFile = () => {
    onChange({ path: "", url: "" });
    setError("");
  };

  return (
    <div className="ind-field ind-field-full cms-image-field">
      <span>{label}</span>
      <div className="cms-image-field-body">
        <div className={`cms-file-preview${fileName ? " has-file" : ""}`}>
          {fileName ? (
            <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="cms-file-link">
              <FileText size={18} />
              <span>{fileName}</span>
            </a>
          ) : (
            <span className="cms-image-placeholder">
              <Upload size={22} />
              <span>{uploading ? "Envoi…" : "Ajouter un document"}</span>
            </span>
          )}
        </div>
        <div className="cms-image-actions">
          <button type="button" className="p1l-btn p1l-btn-ghost" onClick={pickFile} disabled={disabled || uploading}>
            {fileName ? "Remplacer" : "Parcourir"}
          </button>
          {fileName ? (
            <button
              type="button"
              className="p1l-iconbtn is-danger"
              onClick={clearFile}
              disabled={disabled || uploading}
              title="Retirer le document"
              aria-label="Retirer le document"
            >
              <Trash2 size={14} />
            </button>
          ) : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf"
        className="cms-image-input"
        onChange={onFile}
      />
      {error ? <p className="cms-image-error">{error}</p> : null}
    </div>
  );
}
