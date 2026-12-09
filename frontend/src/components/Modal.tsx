import { useEffect, type ReactNode } from "react";
import { Icon } from "./Icon";

export function Modal({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-ink/50 backdrop-blur-[2px] flex items-center justify-center p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={label} className="relative bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl max-h-[90dvh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="Закрыть" className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white/90 text-ink flex items-center justify-center shadow hover:bg-white">
          <Icon n="close" className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>
  );
}
