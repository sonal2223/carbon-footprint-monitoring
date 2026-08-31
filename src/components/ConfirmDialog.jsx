import { useEffect } from "react";
import "./confirm-dialog.css";

function ConfirmDialog({
  open,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !loading) onCancel();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="ct-confirm-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && !loading && onCancel()}>
      <section className="ct-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="ct-confirm-title" aria-describedby="ct-confirm-message">
        <div className={`ct-confirm-icon${danger ? " danger" : ""}`} aria-hidden="true">!</div>
        <h2 id="ct-confirm-title">{title}</h2>
        <p id="ct-confirm-message">{message}</p>
        <div className="ct-confirm-actions">
          <button type="button" className="ct-confirm-cancel" onClick={onCancel} disabled={loading}>{cancelLabel}</button>
          <button type="button" className={`ct-confirm-submit${danger ? " danger" : ""}`} onClick={onConfirm} disabled={loading}>
            {loading ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

export default ConfirmDialog;
