import type { ReactNode } from "react";

type Props = { children: ReactNode; className?: string; onClick?: () => void; ariaLabel?: string };

export function Card({ children, className = "", onClick, ariaLabel }: Props) {
  const base = `min-w-0 rounded-3xl bg-white p-6 border border-slate-100 card-shadow text-left w-full break-words ${className}`;
  if (onClick)
    return (
      <button type="button" onClick={onClick} aria-label={ariaLabel} className={`${base} transition hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.99]`}>
        {children}
      </button>
    );
  return <div className={base}>{children}</div>;
}

export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex justify-between items-center gap-3">
      <h2 className="text-2xl font-extrabold">{children}</h2>
      {action}
    </div>
  );
}
