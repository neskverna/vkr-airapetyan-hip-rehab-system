import { useState } from "react";
import { Link } from "react-router-dom";
import { useCaregiver } from "../api/hooks";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { Notice, ErrorBanner, Spinner } from "../components/Feedback";
import { formatPhone } from "../lib/format";

export function CaregiverPage() {
  const { data, isLoading, error, refetch } = useCaregiver();
  const [tab, setTab] = useState(0);

  if (isLoading) return <Spinner />;
  if (error || !data) return <ErrorBanner message={error?.message ?? "Ошибка"} onRetry={() => refetch()} />;
  const s = data.sections[tab];

  return (
    <div>
      <PageHeader title="Для близких" sub="Руководство для помощника: родных и друзей" />
      <div className="grid lg:grid-cols-[300px_1fr] gap-8 items-start">
        <div className="grid gap-6">
          <div className="rounded-3xl bg-white p-2 card-shadow grid gap-1" role="tablist" aria-orientation="vertical">
            {data.sections.map((sec, i) => (
              <button key={sec.key} type="button" role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
                className={`min-h-14 rounded-2xl px-4 text-left text-lg font-bold flex items-center justify-between gap-2 transition ${tab === i ? "bg-brand text-white" : "text-slate-600 hover:bg-slate-50"}`}>
                {sec.tab} <Icon n="right" className="w-5 h-5 shrink-0" />
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-rose-50 p-5">
            <div className="text-lg font-extrabold text-rose-900">Ваш помощник</div>
            {data.caregiver_phone ? (
              <>
                <div className="text-lg mt-1">{data.caregiver_name || "Без имени"}</div>
                <div className="text-base text-slate-600">{formatPhone(data.caregiver_phone)}</div>
                <a href={`tel:${data.caregiver_phone}`} className="mt-4 h-14 rounded-2xl bg-rose-600 text-white text-lg font-bold flex items-center justify-center gap-2 hover:bg-rose-700">
                  <Icon n="phone" /> Позвонить
                </a>
              </>
            ) : (
              <>
                <p className="text-base text-slate-600 mt-1">Контакт помощника не указан.</p>
                <Link to="/onboarding?step=6" className="mt-4 h-12 rounded-2xl border-2 border-rose-600 text-rose-700 font-bold flex items-center justify-center gap-2 hover:bg-rose-100">
                  Добавить контакт
                </Link>
              </>
            )}
          </div>
        </div>

        <section className="rounded-[2rem] bg-white border border-slate-100 card-shadow p-8">
          <h2 className="text-3xl font-extrabold">{s.title}</h2>
          <ol className="mt-6 grid gap-4">
            {s.steps.map((st, i) => (
              <li key={st} className="flex gap-4 text-lg items-start">
                <span className="w-10 h-10 shrink-0 rounded-full bg-teal/15 text-teal-800 font-extrabold flex items-center justify-center">{i + 1}</span>
                <span className="pt-1.5">{st}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6"><Notice>{s.note}</Notice></div>
        </section>
      </div>
    </div>
  );
}
