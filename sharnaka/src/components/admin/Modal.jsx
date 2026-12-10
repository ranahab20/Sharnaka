import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";

const SIZES = {
  sm: "max-w-md",
  md: "max-w-[560px]",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

// Dialog with a title, close button, body and optional footer (buttons).
// Closes on Escape and backdrop click unless `busy` (e.g. while saving).
function Modal({ open, onClose, title, children, footer, size = "md", busy = false, className = "" }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape" && !busy) onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, busy, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      dir="rtl"
      className="fixed inset-0 z-[150] flex items-end justify-center bg-ink/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white text-ink shadow-md sm:rounded-3xl ${SIZES[size] ?? SIZES.md} ${className}`}
      >
        <div className="flex items-center justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-8">
          {title && (
            <h2 id={titleId} className="font-title text-[22px] font-bold text-olive sm:text-[26px]">
              {title}
            </h2>
          )}
          <button
            type="button"
            onClick={() => onClose?.()}
            disabled={busy}
            aria-label="إغلاق"
            className="mr-auto flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-cream text-olive transition-colors hover:bg-sand-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            <LuX className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-8">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center gap-3 border-t border-sand/60 px-6 py-5 sm:px-8">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
