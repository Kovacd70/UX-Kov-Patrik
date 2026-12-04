import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from "react";

const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Dialog({
  title,
  children,
  onClose,
  showCloseButton = true,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  showCloseButton?: boolean;
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  // onClose býva inline funkcia, ktorá sa pri každom renderi rodiča vytvorí nanovo.
  // Držíme ju v ref, aby sa efekt (presun fokusu, návrat fokusu) nespúšťal znova
  // pri každom renderi rodiča a nevracal fokus na pôvodné tlačidlo počas písania.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    const focusable = Array.from(dialog?.querySelectorAll<HTMLElement>(focusableSelector) ?? []);
    // Fokus ide na prvú akciu v obsahu (napr. prvý termín), nie na tlačidlo ×.
    const initial = focusable.find((el) => !el.hasAttribute("data-dialog-close")) ?? focusable[0];
    (initial ?? dialog)?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;

      const elements = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
      if (elements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      opener?.focus();
    };
  }, []);

  const closeFromBackdrop = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <div className="modal-backdrop" onMouseDown={closeFromBackdrop}>
      <section
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="modal-title">
          <h2 id={titleId}>{title}</h2>
          {showCloseButton && (
            <button type="button" aria-label="Zavrieť" data-dialog-close onClick={onClose}>
              ×
            </button>
          )}
        </div>
        {children}
      </section>
    </div>
  );
}
