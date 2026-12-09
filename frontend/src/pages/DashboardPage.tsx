import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAddCheckin, useCheckins, useMe, useProfile, useRecommendations, useToday, useToggle } from "../api/hooks";
import { Card, CardTitle } from "../components/Card";
import { Icon } from "../components/Icon";
import { OutlineBtn } from "../components/Buttons";
import { ErrorBanner, Spinner } from "../components/Feedback";
import { PainChart } from "../components/PainChart";
import { MOODS, MOOD_LABELS, greeting, painTone, todayLabel } from "../lib/format";
import { ORDER, STAGE_META } from "../lib/stages";
import type { Stage } from "../types";

function ProgressRing({ value }: { value: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 80 80" className="w-28 h-28 -rotate-90" aria-hidden>
      <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="8" />
      <circle cx="40" cy="40" r={r} fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value)} className="transition-all duration-500" />
    </svg>
  );
}

function Timeline({ stage }: { stage: Stage }) {
  const cur = ORDER.indexOf(stage);
  return (
    <div className="mt-5 grid gap-3">
      {ORDER.map((k, i) => {
        const m = STAGE_META[k];
        const now = i === cur;
        return (
          <div key={k} className={`flex items-center gap-4 rounded-2xl px-4 py-3 ${now ? `${m.bg} text-white shadow-md` : `${m.soft} ${m.text} ${i < cur ? "opacity-70" : ""}`}`}>
            <div className="w-10 h-10 shrink-0 rounded-full bg-white/85 text-ink flex items-center justify-center font-extrabold">
              {i < cur ? <Icon n="check" className="w-5 h-5 text-teal" sw={3} /> : i + 1}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-extrabold text-lg leading-tight">{m.label}</div>
              {now && <div className="text-sm font-bold opacity-95">Вы здесь</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function FeelingCard() {
  const [pain, setPain] = useState(3);
  const [mood, setMood] = useState(3);
  const [saved, setSaved] = useState(false);
  const add = useAddCheckin();
  const { data: history = [] } = useCheckins();
  const tone = painTone(pain);

  return (
    <Card>
      <CardTitle>Как вы себя чувствуете?</CardTitle>
      <div className="mt-5 grid md:grid-cols-2 gap-x-10 gap-y-6">
      <div>
      <div className="flex justify-between items-end">
        <span className="text-lg font-bold">Уровень боли</span>
        <span className={`text-3xl font-extrabold ${tone.text}`}>{pain}<span className="text-lg text-slate-400">/10</span></span>
      </div>
      <input type="range" min={0} max={10} value={pain} onChange={(e) => { setPain(+e.target.value); setSaved(false); }} aria-label="Уровень боли" className="w-full h-10 accent-teal cursor-pointer" />
      <div className="flex justify-between text-base text-slate-500"><span>Нет боли</span><span>Сильная</span></div>
      {pain >= 8 && (
        <p className="mt-3 rounded-2xl bg-rose-50 text-rose-700 p-3 text-base font-bold">
          Сильная боль: свяжитесь с врачом или медперсоналом. Приложение не даёт советов по лекарствам.
        </p>
      )}
      <div className="mt-5 text-lg font-bold">Настроение</div>
      <div className="mt-2 flex justify-between gap-2" role="radiogroup" aria-label="Настроение">
        {MOODS.map((m, i) => (
          <button key={m} type="button" role="radio" aria-checked={mood === i + 1} title={MOOD_LABELS[i]} onClick={() => { setMood(i + 1); setSaved(false); }}
            className={`w-14 h-14 rounded-2xl text-3xl flex items-center justify-center transition ${mood === i + 1 ? "bg-teal/15 ring-4 ring-teal scale-110" : "bg-slate-50 hover:bg-slate-100"}`}>
            {m}
          </button>
        ))}
      </div>
      {add.error && <div className="mt-3"><ErrorBanner message={add.error.message} /></div>}
      <OutlineBtn disabled={add.isPending || saved} onClick={() => add.mutate({ pain, mood }, { onSuccess: () => setSaved(true) })} className="mt-5 w-full">
        {saved ? <><Icon n="check" className="w-5 h-5" sw={3} /> Сохранено</> : add.isPending ? "Сохраняем…" : "Сохранить отметку"}
      </OutlineBtn>
      </div>
      <div className="md:border-l md:pl-10 border-slate-100 flex flex-col justify-center">
        <PainChart items={history} />
      </div>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const { data: me } = useMe();
  const profile = useProfile();
  const today = useToday();
  const toggle = useToggle("today");
  const recs = useRecommendations();
  const navigate = useNavigate();

  if (profile.isLoading) return <Spinner />;
  if (profile.error || !profile.data) return <ErrorBanner message={profile.error?.message ?? "Ошибка"} onRetry={() => profile.refetch()} />;
  const p = profile.data;
  const done = today.data?.done ?? 0;
  const total = today.data?.total ?? 0;
  const pct = total ? Math.round((done / total) * 100) : 0;

  const quick = [
    { icon: "tool", title: "Подготовить дом", sub: "Чек-лист для квартиры", cls: "bg-sky-100 text-sky-800", to: "/home-prep" },
    { icon: "run", title: "План упражнений", sub: "Отметки на сегодня", cls: "bg-teal/15 text-teal-800", to: "/exercises" },
    { icon: "heart", title: "Для близких", sub: "Руководство помощнику", cls: "bg-rose-100 text-rose-800", to: "/caregiver" },
  ];

  return (
    <div className="grid gap-8">
      {/* Приветствие */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand to-teal text-white px-8 xl:px-10 py-9 flex items-center justify-between gap-8 shadow-[0_20px_40px_-20px_rgba(11,110,138,0.6)]">
        <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-white/10" aria-hidden />
        <div className="relative min-w-0">
          <div className="text-lg opacity-90 first-letter:uppercase">{todayLabel()}</div>
          <div className="text-xl font-bold mt-1">{greeting()}, {me?.name}</div>
          <div className="mt-4 inline-block bg-white text-brand rounded-full px-4 py-1 text-base font-extrabold">Этап: {p.stage_label}</div>
          <h1 className="text-4xl xl:text-5xl font-extrabold mt-3 leading-tight">{p.day_label}</h1>
          <p className="text-xl mt-3 opacity-95 max-w-2xl">{p.message}</p>
        </div>
        <div className="relative hidden md:flex flex-col items-center shrink-0">
          <div className="relative">
            <ProgressRing value={total ? done / total : 0} />
            <div className="absolute inset-0 flex items-center justify-center text-2xl font-extrabold">{pct}%</div>
          </div>
          <div className="mt-2 text-base font-bold opacity-95">Выполнено сегодня: {done} из {total}</div>
        </div>
      </section>

      <div className="grid xl:grid-cols-[minmax(0,1fr)_380px] gap-8 items-start">
        <div className="grid gap-8 min-w-0">
          {/* Фокус на сегодня */}
          <Card>
            <CardTitle action={<span className="text-lg font-bold text-teal">{pct}%</span>}>Фокус на сегодня</CardTitle>
            <div className="h-2 bg-slate-100 rounded-full mt-3 overflow-hidden"><div className="h-full bg-teal transition-all" style={{ width: `${pct}%` }} /></div>
            {today.isLoading && <Spinner />}
            {today.error && <div className="mt-4"><ErrorBanner message={today.error.message} onRetry={() => today.refetch()} /></div>}
            <ul className="mt-4 grid md:grid-cols-2 gap-3">
              {today.data?.items.map((t) => (
                <li key={t.key}>
                  <button type="button" role="checkbox" aria-checked={t.done} onClick={() => toggle.mutate(t.key)}
                    className={`w-full h-full min-h-20 rounded-2xl px-4 py-3 flex items-center gap-4 text-left text-lg transition ${t.done ? "bg-teal/10" : "bg-slate-50 hover:bg-slate-100"}`}>
                    <span className={`w-9 h-9 shrink-0 rounded-full border-2 flex items-center justify-center ${t.done ? "bg-teal border-teal text-white" : "border-slate-300 bg-white"}`}>
                      {t.done && <Icon n="check" className="w-5 h-5" sw={3} />}
                    </span>
                    <span className={t.done ? "line-through text-slate-500" : "font-bold"}>{t.text}</span>
                  </button>
                </li>
              ))}
            </ul>
            {toggle.error && <div className="mt-3"><ErrorBanner message={toggle.error.message} /></div>}
          </Card>

          {/* Рекомендации */}
          <section>
            <div className="flex items-end justify-between gap-4 mb-4">
              <div>
                <h2 className="text-2xl font-extrabold">Рекомендации для вас</h2>
                <p className="text-base text-slate-600">Подобраны по вашим ответам</p>
              </div>
              <Link to="/library" className="text-brand font-bold text-lg flex items-center gap-1 hover:underline underline-offset-4">Вся библиотека <Icon n="right" className="w-5 h-5" /></Link>
            </div>
            {recs.isLoading && <Spinner />}
            {recs.error && <ErrorBanner message={recs.error.message} onRetry={() => recs.refetch()} />}
            {/* Горизонтальные карточки, как в макете: иконка слева, текст справа */}
            <div className="grid gap-4">
              {recs.data?.map((i) => (
                <Card key={i.id} onClick={() => navigate(`/library?item=${i.id}`)} className="!p-0 overflow-hidden flex items-stretch">
                  <div className={`w-28 shrink-0 bg-gradient-to-br ${i.color} text-white flex items-center justify-center`}>
                    <span className="w-14 h-14 rounded-full bg-white/25 flex items-center justify-center"><Icon n={i.icon} className="w-8 h-8" /></span>
                  </div>
                  <div className="p-5 min-w-0 flex-1">
                    <div className="text-sm font-bold text-teal-800 bg-teal/15 rounded-full px-3 py-0.5 inline-block">{i.why}</div>
                    <div className="text-xl font-extrabold leading-snug mt-2">{i.title}</div>
                    <div className="text-base text-slate-500 mt-1">{i.kind} · {i.category} · {i.duration}</div>
                  </div>
                  <div className="hidden sm:flex items-center pr-5 text-brand"><Icon n="right" className="w-6 h-6" /></div>
                </Card>
              ))}
            </div>
          </section>

          <FeelingCard />
        </div>

        {/* Правая колонка */}
        <div className="grid gap-8 xl:sticky xl:top-8">
          <Card onClick={() => navigate("/roadmap")} ariaLabel="Ваш путь — подробнее">
            <CardTitle action={<span className="text-brand font-bold flex items-center gap-1">Подробнее <Icon n="right" className="w-5 h-5" /></span>}>Ваш путь</CardTitle>
            <Timeline stage={p.stage} />
          </Card>

          {/* Быстрый доступ */}
          <section>
            <h2 className="text-2xl font-extrabold mb-4">Быстрый доступ</h2>
            <div className="grid gap-3">
              {quick.map((q) => (
                <Link key={q.to} to={q.to} className={`${q.cls} rounded-3xl p-4 flex items-center gap-4 font-bold transition hover:-translate-y-0.5 hover:shadow-md`}>
                  <span className="w-14 h-14 rounded-2xl bg-white/70 flex items-center justify-center shrink-0"><Icon n={q.icon} className="w-8 h-8" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-tight">{q.title}</span>
                    <span className="block text-sm font-semibold opacity-80">{q.sub}</span>
                  </span>
                  <Icon n="right" className="w-5 h-5 shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
