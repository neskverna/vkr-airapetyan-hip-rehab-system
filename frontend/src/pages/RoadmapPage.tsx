import { useState } from "react";
import { useRoadmap } from "../api/hooks";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { ErrorBanner, Spinner } from "../components/Feedback";
import { STAGE_META } from "../lib/stages";
import type { Stage } from "../types";

export function RoadmapPage() {
  const { data, isLoading, error, refetch } = useRoadmap();
  const [open, setOpen] = useState<Stage | null>(null);

  if (isLoading) return <Spinner />;
  if (error || !data) return <ErrorBanner message={error?.message ?? "Ошибка"} onRetry={() => refetch()} />;

  const selKey = open ?? data.current;
  const sel = data.stages.find((s) => s.key === selKey)!;
  const sm = STAGE_META[sel.key];

  return (
    <div>
      <PageHeader title="Ваш путь" sub="Выберите этап, чтобы узнать, что делать и чего ждать" />

      {/* Горизонтальная шкала этапов */}
      <div className="grid grid-cols-3 gap-6">
        {data.stages.map((s, i) => {
          const m = STAGE_META[s.key];
          const active = s.key === selKey;
          return (
            <button key={s.key} type="button" onClick={() => setOpen(s.key)} aria-pressed={active}
              className={`relative rounded-3xl p-6 pt-5 text-center bg-white border-2 card-shadow transition hover:-translate-y-0.5 ${active ? "border-current " + m.text : "border-transparent"}`}>
              <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center text-white ${m.bg} ${s.status === "now" ? `ring-8 ${m.ring}` : s.status === "next" ? "opacity-50" : ""}`}>
                <Icon n={s.status === "done" ? "check" : s.icon} className="w-8 h-8" />
              </div>
              <div className={`mt-4 inline-block rounded-full px-3 py-0.5 text-lg font-extrabold ${m.soft} ${m.text}`}>{i + 1}. {s.label}</div>
              <div className="text-base text-slate-500 mt-1">{s.time}</div>
              <div className="mt-2 h-7">
                {s.status === "now" && <span className={`${m.bg} text-white rounded-full px-3 py-1 text-sm font-bold`}>Вы здесь</span>}
                {s.status === "done" && <span className="text-teal font-bold text-sm">Пройдено</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* Подробности выбранного этапа */}
      <section className="mt-8 rounded-[2rem] bg-white border border-slate-100 card-shadow p-8 grid lg:grid-cols-[1.4fr_1fr] gap-8">
        <div>
          <div className={`inline-block rounded-full px-3 py-0.5 text-base font-extrabold ${sm.soft} ${sm.text}`}>{sel.label} · {sel.time}</div>
          <h2 className="text-2xl font-extrabold mt-3">Что делать</h2>
          <ul className="mt-3 grid gap-3">
            {sel.todo.map((t) => (
              <li key={t} className="flex gap-3 text-lg"><Icon n="check" className="w-6 h-6 mt-0.5 shrink-0 text-teal" sw={3} />{t}</li>
            ))}
          </ul>
        </div>
        <div className={`rounded-3xl p-6 ${sm.soft} self-start`}>
          <div className={`text-xl font-extrabold ${sm.text}`}>Чего ждать</div>
          <p className="text-lg mt-2">{sel.expect}</p>
          <p className="text-base text-slate-600 mt-4">Сроки примерные и зависят от рекомендаций вашего хирурга.</p>
        </div>
      </section>
    </div>
  );
}
