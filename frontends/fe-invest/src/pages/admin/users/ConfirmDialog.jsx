import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

/** Modal de confirmation (remplace window.confirm). */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmer",
  cancelLabel = "Annuler",
  busy = false,
  busyLabel = "Traitement…",
  onConfirm,
  onCancel,
  danger = false,
  titleId = "invest-confirm-dialog-title",
  descId = "invest-confirm-dialog-desc",
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onCancel?.();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => panelRef.current?.focus?.(), 0);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, busy, onCancel]);

  if (!open) return null;

  return createPortal(
    <div
      className="ims-confirm-backdrop"
      role="presentation"
      onClick={() => !busy && onCancel?.()}
    >
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        className="ims-confirm-panel"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        <h3 id={titleId} className="ims-confirm-title">
          {title}
        </h3>
        <div id={descId} className="ims-confirm-text">
          {description}
        </div>
        <div className="ims-confirm-actions">
          <button
            type="button"
            className="ind-btn ind-btn-ghost"
            disabled={busy}
            onClick={() => onCancel?.()}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            className={danger ? "ind-btn ind-btn-no" : "ind-btn ind-btn-ok"}
            disabled={busy}
            onClick={() => onConfirm?.()}
          >
            {busy ? busyLabel : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
