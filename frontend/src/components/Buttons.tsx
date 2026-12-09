import type { ButtonHTMLAttributes, ReactNode } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode };

export function PrimaryBtn({ children, className = "", type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      {...rest}
      className={`h-14 rounded-2xl bg-gradient-to-br from-brand-dark via-brand to-[#12b5a6] text-white text-lg font-bold shadow-[0_10px_24px_-6px_rgba(11,110,138,0.55)] ring-1 ring-white/20 px-6 flex items-center justify-center gap-2 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60 disabled:hover:brightness-100 ${className}`}
    >
      {children}
    </button>
  );
}

export function OutlineBtn({ children, className = "", type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      {...rest}
      className={`h-14 rounded-2xl border-2 border-brand text-brand text-lg font-bold px-6 flex items-center justify-center gap-2 transition hover:bg-brand/5 active:bg-brand/10 disabled:opacity-60 ${className}`}
    >
      {children}
    </button>
  );
}
