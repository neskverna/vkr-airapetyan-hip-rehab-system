import { Link } from "react-router-dom";
import { useCheckins, useMe, useProfile } from "../api/hooks";
import { Card, CardTitle } from "../components/Card";
import { Icon } from "../components/Icon";
import { PageHeader } from "../components/PageHeader";
import { ErrorBanner, Spinner } from "../components/Feedback";
import { MOODS, MOOD_LABELS, formatDate, formatPhone, painTone } from "../lib/format";

export function ProfilePage() {
  const { data: me } = useMe();
  const { data: p, isLoading, error, refetch } = useProfile();
  const checkins = useCheckins();

  if (isLoading) return <Spinner />;
  if (error || !p) return <ErrorBanner message={error?.message ?? "Ошибка"} onRetry={() => refetch()} />;

  const rows: [string, string][] = [
    ["Пол", p.gender], ["Возраст", `${p.age}`], ["Рост", `${p.height} см`], ["Вес", `${p.weight} кг`],
    ["Активность до операции", p.activity], ["Оперируемая нога", p.side], ["Живу", p.household],
    ["Ступеньки в доме", p.stairs], ["В ванной", p.bath], ["Этап", p.stage_label],
    ["Дата операции", p.surgery_date ? formatDate(p.surgery_date, { day: "numeric", month: "long", year: "numeric" }) : "Не указана"],
    ["Помощник", p.caregiver_phone ? `${p.caregiver_name || "Без имени"}, ${formatPhone(p.caregiver_phone)}` : "Не указан"],
  ];

  return (
    <div>
      <PageHeader
        title="Профиль"
        action={<Link to="/onboarding" className="h-14 rounded-2xl border-2 border-brand text-brand text-lg font-bold px-6 flex items-center gap-2 hover:bg-brand/5"><Icon n="edit" className="w-5 h-5" /> Изменить мои ответы</Link>}
      />
      <div className="grid xl:grid-cols-[380px_1fr] gap-8 items-start">
        <div className="grid gap-6">
          <Card className="flex items-center gap-4">
            <div className="w-18 h-18 rounded-full bg-gradient-to-br from-brand to-teal text-white text-3xl font-bold flex items-center justify-center shrink-0">{me?.name?.[0]?.toUpperCase()}</div>
            <div className="min-w-0">
              <div className="text-2xl font-extrabold truncate">{me?.name}</div>
              <div className="text-base text-slate-500">{me && formatPhone(me.phone)}</div>
              <div className="text-lg text-slate-700 font-bold mt-1">{p.day_label}</div>
            </div>
          </Card>
          <Link to="/caregiver" className="rounded-3xl p-5 bg-teal/15 flex items-center gap-4 hover:bg-teal/20 transition">
            <Icon n="heart" className="w-9 h-9 text-teal shrink-0" />
            <div className="flex-1 min-w-0"><div className="text-xl font-extrabold">Режим для близких</div><div className="text-base text-slate-600">Руководство для помощника</div></div>
            <Icon n="right" />
          </Link>
          <Link to="/roadmap" className="rounded-3xl p-5 bg-white card-shadow flex items-center gap-4 hover:bg-slate-50 transition">
            <Icon n="route" className="w-9 h-9 text-brand shrink-0" />
            <div className="flex-1 text-xl font-extrabold">Ваш путь восстановления</div><Icon n="right" />
          </Link>
          <p className="text-base text-slate-500">«Мой Шаг» даёт общие рекомендации. Приложение не ставит диагнозы и не назначает лекарства. Всегда следуйте указаниям вашего врача.</p>
        </div>

        <div className="grid gap-8">
          <Card>
            <CardTitle>Мои ответы</CardTitle>
            <dl className="mt-4 grid 2xl:grid-cols-2 gap-x-10">
              {rows.map(([a, b]) => (
                <div key={a} className="flex justify-between gap-4 py-3 text-lg border-b border-slate-100">
                  <dt className="text-slate-600">{a}</dt>
                  <dd className="font-bold text-right min-w-0">{b}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <CardTitle>Дневник самочувствия</CardTitle>
            {checkins.isLoading && <Spinner />}
            {checkins.error && <div className="mt-4"><ErrorBanner message={checkins.error.message} /></div>}
            {checkins.data?.length === 0 && <p className="mt-3 text-lg text-slate-600">Отметок пока нет. Сохраните первую на <Link to="/" className="text-brand font-bold underline underline-offset-4">главной</Link>.</p>}
            {!!checkins.data?.length && (
              <table className="mt-4 w-full text-lg">
                <thead>
                  <tr className="text-left text-base text-slate-500">
                    <th className="font-bold pb-2">Когда</th><th className="font-bold pb-2">Боль</th><th className="font-bold pb-2">Настроение</th>
                  </tr>
                </thead>
                <tbody>
                  {checkins.data.map((c) => {
                    const t = painTone(c.pain);
                    return (
                      <tr key={c.id} className="border-t border-slate-100">
                        <td className="py-3">{formatDate(c.created_at, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</td>
                        <td className="py-3"><span className={`font-extrabold ${t.text}`}>{c.pain}/10</span> <span className="text-slate-500 text-base">· {t.label}</span></td>
                        <td className="py-3">{MOODS[c.mood - 1]} <span className="text-slate-600 text-base">{MOOD_LABELS[c.mood - 1]}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
