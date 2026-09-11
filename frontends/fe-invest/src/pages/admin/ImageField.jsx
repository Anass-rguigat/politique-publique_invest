import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { mediaUrl, mediaUploadError, uploadMediaImage } from "../../admin/media";

const MAX_IMAGE_BYTES = 50 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/png",
  "image/x-png",
  "image/webp",
  "image/gif",
  "image/bmp",
  "image/x-ms-bmp",
  "image/avif",
  "image/tiff",
  "image/x-tiff",
]);
const ALLOWED_EXT = /\.(jpe?g|jfif|png|webp|gif|bmp|dib|avif|tiff?)$/i;

function validateImageFile(file) {
  if (!file) return "Fichier requis.";
  if (file.size > MAX_IMAGE_BYTES) {
    return "L’image est trop volumineuse (max 50 Mo). Compressez-la ou choisissez un autre fichier.";
  }
  const mime = (file.type || "").toLowerCase();
  const nameOk = ALLOWED_EXT.test(file.name || "");
  if (mime && !ALLOWED_MIME.has(mime) && !nameOk) {
    return "Format non supporté. Utilisez JPEG, PNG, WebP, GIF, BMP, AVIF ou TIFF.";
  }
  if (!mime && !nameOk) {
    return "Format non supporté. Utilisez JPEG, PNG, WebP, GIF, BMP, AVIF ou TIFF.";
  }
  return "";
}

export default function ImageField({ label = "Image", value = "", onChange, disabled = false }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const previewUrl = value ? mediaUrl(value) : "";

  const pickFile = () => {
    if (!disabled && !uploading) inputRef.current?.click();
  };

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const localErr = validateImageFile(file);
    if (localErr) {
      setError(localErr);
      return;
    }

    setUploading(true);
    setError("");
    try {
      const uploaded = await uploadMediaImage(file);
      onChange({ path: uploaded.path, url: uploaded.url });
    } catch (err) {
      setError(mediaUploadError(err));
    } finally {
      setUploading(false);
    }
  };

  const clearImage = () => {
    onChange({ path: "", url: "" });
    setError("");
  };

  return (
    <div className="ind-field ind-field-full cms-image-field">
      <span>{label}</span>
      <div className="cms-image-field-body">
        <button
          type="button"
          className={`cms-image-preview${previewUrl ? " has-image" : ""}`}
          onClick={pickFile}
          disabled={disabled || uploading}
          aria-label={previewUrl ? "Changer l'image" : "Ajouter une image"}
        >
          {previewUrl ? (
            <img src={previewUrl} alt="" />
          ) : (
            <span className="cms-image-placeholder">
              <ImagePlus size={22} />
              <span>{uploading ? "Envoi…" : "Ajouter une image"}</span>
            </span>
          )}
        </button>
        <div className="cms-image-actions">
          <button type="button" className="p1l-btn p1l-btn-ghost" onClick={pickFile} disabled={disabled || uploading}>
            {previewUrl ? "Remplacer" : "Parcourir"}
          </button>
          {previewUrl ? (
            <button
              type="button"
              className="p1l-iconbtn is-danger"
              onClick={clearImage}
              disabled={disabled || uploading}
              title="Retirer l'image"
              aria-label="Retirer l'image"
            >
              <Trash2 size={14} />
            </button>
          ) : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,image/tiff,.jpg,.jpeg,.jfif,.png,.webp,.gif,.bmp,.avif,.tif,.tiff"
        className="cms-image-input"
        onChange={onFile}
      />
      <p className="cms-image-hint">JPEG, PNG, WebP, GIF, BMP, AVIF, TIFF · jusqu’à 50 Mo</p>
      {error ? <p className="cms-image-error">{error}</p> : null}
    </div>
  );
}
