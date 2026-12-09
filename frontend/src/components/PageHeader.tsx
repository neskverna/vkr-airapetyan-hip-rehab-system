import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "./Icon";

export function PageHeader({ title, sub, back, action }: { title: string; sub?: string; back?: boolean; action?: ReactNode }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-end justify-between gap-6 mb-8">
      <div className="flex items-start gap-4 min-w-0">
        {back && (
          <button type="button" onClick={() => navigate(-1)} aria-label="Назад" className="w-12 h-12 shrink-0 rounded-full bg-white card-shadow flex items-center justify-center text-brand hover:bg-brand/5 mt-1">
            <Icon n="back" />
          </button>
        )}
        <div className="min-w-0">
          <h1 className="text-4xl font-extrabold leading-tight">{title}</h1>
          {sub && <p className="text-lg text-slate-600 mt-1">{sub}</p>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
