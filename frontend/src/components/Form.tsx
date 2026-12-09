import type { InputHTMLAttributes, ReactNode } from "react";
import { Icon } from "./Icon";

// Выбор одного варианта крупными карточками (как в макете)
export function Choice<T extends string>({ opts, value, onChange, cols = 1, label }: { opts: readonly T[]; value: T; onChange: (v: T) => void; cols?: 1 | 2 | 3; label?: string }) {
  const grid = cols === 2 ? "grid-cols-2" : cols === 3 ? "grid-cols-3" : "grid-cols-1";
  return (
    <div role="radiogroup" aria-label={label} className={`grid gap-3 ${grid}`}>
      {opts.map((o) => {
        const on = value === o;
        return (
          <button key={o} type="button" role="radio" aria-checked={on} onClick={() => onChange(o)} className={`min-h-16 rounded-2xl border-2 px-5 text-xl flex items-center justify-between gap-3 font-bold transition ${on ? "border-teal bg-teal/10 text-brand" : "border-slate-200 bg-white hover:border-teal/50"}`}>
            <span className="text-left">{o}</span>
            <span className={`w-7 h-7 shrink-0 rounded-md border-2 flex items-center justify-center ${on ? "bg-teal border-teal text-white" : "border-slate-300"}`}>{on && <Icon n="check" className="w-5 h-5" sw={3} />}</span>
          </button>
        );
      })}
    </div>
  );
}

// Число с кнопками «−» и «+»; значение можно и ввести с клавиатуры
export function Stepper({ label, value, onChange, unit, min, max }: { label: string; value: number; onChange: (n: number) => void; unit: string; min: number; max: number }) {
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const btn = "w-14 h-14 shrink-0 rounded-2xl bg-slate-100 text-3xl font-bold text-brand hover:bg-slate-200 disabled:opacity-40";
  return (
    <div className="rounded-3xl bg-white p-5 border border-slate-100 card-shadow">
      <div className="text-lg font-bold text-slate-600">{label}</div>
      <div className="flex items-center justify-between gap-2 mt-3">
        <button type="button" disabled={value <= min} onClick={() => onChange(clamp(value - 1))} className={btn} aria-label={`Уменьшить: ${label}`}>−</button>
        <label className="flex items-baseline gap-1 justify-center">
          <input
            type="number"
            inputMode="numeric"
            value={value}
            min={min}
            max={max}
            aria-label={label}
            onChange={(e) => onChange(Number(e.target.value) || min)}
            onBlur={(e) => onChange(clamp(Number(e.target.value) || min))}
            className="w-24 text-center text-4xl font-extrabold bg-transparent outline-none rounded-lg focus:bg-slate-50 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="text-xl text-slate-500">{unit}</span>
        </label>
        <button type="button" disabled={value >= max} onClick={() => onChange(clamp(value + 1))} className={btn} aria-label={`Увеличить: ${label}`}>+</button>
      </div>
    </div>
  );
}

export function TextField({ label, icon, hint, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: string; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="text-lg font-bold">{label}</span>
      <div className="mt-2 flex items-center h-16 rounded-2xl border-2 border-brand/25 bg-white focus-within:border-brand px-4 gap-3 transition">
        {icon && <Icon n={icon} className="w-6 h-6 text-brand shrink-0" />}
        <input {...rest} className="flex-1 min-w-0 text-xl outline-none bg-transparent placeholder:text-slate-400" />
      </div>
      {hint && <span className="block text-base text-slate-500 mt-1.5">{hint}</span>}
    </label>
  );
}

export const Q = ({ children }: { children: ReactNode }) => <div className="text-xl font-extrabold mb-3">{children}</div>;
