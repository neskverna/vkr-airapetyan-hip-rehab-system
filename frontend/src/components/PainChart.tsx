import { useState } from "react";
import type { CheckIn } from "../types";
import { MOODS, MOOD_LABELS, formatDate } from "../lib/format";

// Столбики уровня боли по последним отметкам (старые слева, новые справа)
export function PainChart({ items }: { items: CheckIn[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const data = [...items].reverse();
  if (data.length === 0) return <p className="text-base text-slate-500">Здесь появится динамика, когда вы сохраните первую отметку.</p>;

  const H = 140;
  const active = hover !== null ? data[hover] : data[data.length - 1];

  return (
    <div>
      <div className="text-base">
        <div className="text-lg font-bold">Динамика боли</div>
        <div className="text-slate-500 mt-0.5" aria-live="polite">
          {formatDate(active.created_at, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}: <b className="text-ink">{active.pain}/10</b> {MOODS[active.mood - 1]}
        </div>
      </div>
      <div className="mt-3 flex gap-3">
        <div className="flex flex-col justify-between text-xs text-slate-400 text-right w-5 shrink-0" style={{ height: H }} aria-hidden>
          <span>10</span><span>5</span><span>0</span>
        </div>
        <div className="relative flex-1" style={{ height: H }}>
          <div className="absolute inset-x-0 top-0 border-t border-slate-100" aria-hidden />
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-slate-100" aria-hidden />
          <div className="absolute inset-0 flex items-end gap-0.5 border-b border-slate-200" role="list" aria-label="Уровень боли по отметкам">
            {data.map((c, i) => (
              <div
                key={c.id}
                role="listitem"
                tabIndex={0}
                aria-label={`${formatDate(c.created_at)}: боль ${c.pain} из 10, настроение «${MOOD_LABELS[c.mood - 1]}»`}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="flex-1 h-full flex items-end justify-center cursor-default outline-none"
              >
                <div
                  className={`w-full max-w-6 rounded-t-[4px] transition-colors ${hover === i || (hover === null && i === data.length - 1) ? "bg-brand" : "bg-teal/60"}`}
                  style={{ height: `${Math.max(3, (c.pain / 10) * 100)}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
