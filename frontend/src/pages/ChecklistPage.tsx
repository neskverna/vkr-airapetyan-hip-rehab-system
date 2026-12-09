import { useChecklist, useToggle } from "../api/hooks";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { ErrorBanner, Notice, Spinner } from "../components/Feedback";

const TEXT = {
  rehab: {
    title: "План упражнений",
    sub: "Упражнения после эндопротезирования бедра. Отметки сохраняются на сегодняшний день.",
  },
  prep: {
    title: "Подготовить дом",
    sub: "Адаптация дома после эндопротезирования. Отметки сохраняются, пока вы их не снимете.",
  },
};

export function ChecklistPage({ kind }: { kind: "rehab" | "prep" }) {
  const { data, isLoading, error, refetch } = useChecklist(kind);
  const toggle = useToggle(kind);
  const pct = data?.total ? Math.round((data.done / data.total) * 100) : 0;

  return (
    <div>
      <PageHeader
        title={TEXT[kind].title}
        sub={TEXT[kind].sub}
        action={data && (
          <div className="rounded-3xl bg-white card-shadow px-6 py-4 w-64">
            <div className="flex justify-between font-bold"><span className="text-slate-600">Выполнено</span><span className="text-teal">{data.done} из {data.total}</span></div>
            <div className="h-2.5 bg-slate-100 rounded-full mt-2 overflow-hidden"><div className="h-full bg-teal transition-all" style={{ width: `${pct}%` }} /></div>
          </div>
        )}
      />

      {kind === "rehab" && (
        <div className="mb-6">
          <Notice>Помните правило 90 градусов: не сгибайте бедро больше прямого угла, не скрещивайте ноги и не наклоняйтесь. Выполняйте только то, что разрешил хирург.</Notice>
        </div>
      )}
      {isLoading && <Spinner />}
      {error && <ErrorBanner message={error.message} onRetry={() => refetch()} />}
      {toggle.error && <div className="mb-4"><ErrorBanner message={toggle.error.message} /></div>}

      <div className="grid md:grid-cols-2 gap-5">
        {data?.items.map((i) => (
          <button key={i.key} type="button" role="checkbox" aria-checked={i.done} onClick={() => toggle.mutate(i.key)}
            className={`rounded-3xl p-6 border text-left flex items-center gap-5 card-shadow transition hover:-translate-y-0.5 ${i.done ? "bg-teal/10 border-teal/30" : "bg-white border-slate-100"}`}>
            <span className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${i.done ? "bg-teal text-white" : "border-2 border-slate-300"}`}>
              {i.done && <Icon n="check" className="w-6 h-6" sw={3} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-xl font-extrabold ${i.done ? "text-slate-500" : ""}`}>{i.title}</span>
              <span className="block text-lg text-slate-600 mt-0.5">{i.text}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
