import { Icon } from "./Icon";

export function Spinner({ label = "Загружаем…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-slate-500 text-lg" role="status">
      <span className="w-7 h-7 rounded-full border-4 border-teal/25 border-t-teal animate-spin" />
      {label}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 p-4 text-lg flex items-center gap-3" role="alert">
      <Icon n="info" className="w-6 h-6 shrink-0" />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-bold underline underline-offset-4 shrink-0">
          Повторить
        </button>
      )}
    </div>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-amber-50 text-amber-900 p-4 text-lg flex gap-3">
      <Icon n="info" className="w-6 h-6 shrink-0 mt-0.5" />
      <div>{children}</div>
    </div>
  );
}
