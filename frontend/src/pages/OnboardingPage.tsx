import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMe, useProfile, useSaveProfile } from "../api/hooks";
import { Icon } from "../components/Icon";
import { Logo } from "../components/Logo";
import { PrimaryBtn, OutlineBtn } from "../components/Buttons";
import { Choice, Q, Stepper, TextField } from "../components/Form";
import { ErrorBanner, Spinner } from "../components/Feedback";
import { formatPhone, phoneDigits } from "../lib/format";
import type { Activity, Gender, ProfileIn, Side, Stage } from "../types";

const STEPS = [
  { title: "О вас", sub: "Пол и возраст" },
  { title: "Рост и вес", sub: "Для подбора трости и ходунков" },
  { title: "Активность до операции", sub: "Насколько вы были подвижны" },
  { title: "Какая нога оперируется?", sub: "Правая или левая" },
  { title: "Ваш дом", sub: "Семья, ступеньки, ванная" },
  { title: "Где вы сейчас?", sub: "Этап и дата операции" },
  { title: "Кто вам помогает?", sub: "Контакт близкого человека" },
];

const STAGE_OPTIONS: Record<string, Stage> = {
  "Готовлюсь к операции": "pre",
  "Нахожусь в стационаре": "hospital",
  "Уже дома после операции": "post",
};

const DEFAULTS: ProfileIn = {
  gender: "Женский", age: 67, height: 168, weight: 78, activity: "Малоподвижный", side: "Правая",
  household: "С семьей", stairs: "Да", bath: "Ванна", stage: "post",
  surgery_date: null, caregiver_name: null, caregiver_phone: null,
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export function OnboardingPage() {
  const { data: me } = useMe();
  const editing = !!me?.has_profile;
  const profileQuery = useProfile(editing);
  const save = useSaveProfile();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [p, setP] = useState<ProfileIn>(DEFAULTS);
  const [loaded, setLoaded] = useState(!editing);
  const [step, setStep] = useState(() => Math.min(STEPS.length - 1, Math.max(0, Number(params.get("step")) || 0)));
  const [maxStep, setMaxStep] = useState(editing ? STEPS.length - 1 : step);

  // При редактировании подставляем сохранённые ответы
  useEffect(() => {
    if (editing && profileQuery.data && !loaded) {
      const { stage_label: _a, day_label: _b, message: _c, ...rest } = profileQuery.data;
      setP({ ...rest, caregiver_phone: rest.caregiver_phone ? formatPhone(rest.caregiver_phone) : null });
      setLoaded(true);
      setMaxStep(STEPS.length - 1);
    }
  }, [editing, profileQuery.data, loaded]);

  const set = <K extends keyof ProfileIn>(k: K, v: ProfileIn[K]) => setP((prev) => ({ ...prev, [k]: v }));

  // Проверки, которые не пускают дальше
  const dateError =
    p.surgery_date && p.stage === "pre" && p.surgery_date < todayIso()
      ? "Для этапа «до операции» укажите дату в будущем"
      : p.surgery_date && p.stage !== "pre" && p.surgery_date > todayIso()
        ? "Операция уже прошла — укажите прошедшую дату"
        : null;
  const cgDigits = phoneDigits(p.caregiver_phone ?? "");
  const phoneError = cgDigits.length > 0 && cgDigits.length < 10 ? "Введите номер полностью: 10 цифр после +7" : null;
  const stepError = step === 5 ? dateError : step === 6 ? phoneError : null;

  const last = step === STEPS.length - 1;
  const goTo = (s: number) => {
    setStep(s);
    setMaxStep((m) => Math.max(m, s));
  };
  const next = () => {
    if (stepError) return;
    if (!last) return goTo(step + 1);
    save.mutate(
      {
        ...p,
        caregiver_name: p.caregiver_name?.trim() || null,
        caregiver_phone: cgDigits.length === 10 ? p.caregiver_phone : null,
      },
      { onSuccess: () => navigate("/", { replace: true }) },
    );
  };

  if (editing && !loaded) return <div className="min-h-dvh grid place-items-center"><Spinner /></div>;

  const stageName = Object.keys(STAGE_OPTIONS).find((k) => STAGE_OPTIONS[k] === p.stage)!;
  const pct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-dvh flex flex-col">
      <header className="px-6 lg:px-10 py-5 flex items-center justify-between">
        <Logo />
        {editing && (
          <Link to="/profile" className="text-lg font-bold text-slate-600 hover:text-ink flex items-center gap-2">
            <Icon n="close" className="w-5 h-5" /> Отменить
          </Link>
        )}
      </header>

      <div className="flex-1 w-full max-w-6xl mx-auto px-6 lg:px-10 pb-10 grid lg:grid-cols-[320px_1fr] gap-8 items-start">
        {/* Список шагов */}
        <aside className="hidden lg:block rounded-3xl bg-white/70 border border-white p-5 card-shadow sticky top-6">
          <div className="text-base font-bold text-slate-500 px-2 mb-2">{editing ? "Изменение ответов" : "Анкета"}</div>
          <ol className="grid gap-1">
            {STEPS.map((s, i) => {
              const done = i < step || (i <= maxStep && i !== step);
              const reachable = i <= maxStep;
              return (
                <li key={s.title}>
                  <button
                    type="button"
                    disabled={!reachable}
                    onClick={() => goTo(i)}
                    aria-current={i === step ? "step" : undefined}
                    className={`w-full rounded-2xl px-3 py-2.5 flex items-center gap-3 text-left transition ${i === step ? "bg-brand/10" : reachable ? "hover:bg-white" : "opacity-50"}`}
                  >
                    <span className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-extrabold ${i === step ? "bg-brand text-white" : done ? "bg-teal text-white" : "bg-slate-100 text-slate-500"}`}>
                      {done && i !== step ? <Icon n="check" className="w-5 h-5" sw={3} /> : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className={`block font-extrabold leading-tight ${i === step ? "text-brand" : ""}`}>{s.title}</span>
                      <span className="block text-sm text-slate-500">{s.sub}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Текущий шаг */}
        <section className="rounded-[2rem] bg-white border border-slate-100 card-shadow p-8 lg:p-10 flex flex-col min-h-[560px]">
          <div className="flex items-center justify-between text-lg font-bold text-brand">
            <span>Шаг {step + 1} из {STEPS.length}</span>
            <span className="text-slate-500">{Math.round(pct)}%</span>
          </div>
          <div className="h-3 rounded-full bg-slate-100 mt-2 overflow-hidden" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={STEPS.length}>
            <div className="h-full rounded-full bg-gradient-to-r from-brand to-teal transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <h1 className="text-4xl font-extrabold mt-8">{STEPS[step].title}</h1>
          <p className="text-lg text-slate-600 mt-1">Это нужно, чтобы подобрать советы именно для вас.</p>

          <div className="mt-8 grid gap-6 content-start flex-1 max-w-3xl">
            {step === 0 && (
              <>
                <div><Q>Ваш пол</Q><Choice label="Ваш пол" opts={["Женский", "Мужской"] as Gender[]} value={p.gender} onChange={(v) => set("gender", v)} cols={2} /></div>
                <div className="max-w-sm"><Stepper label="Возраст" value={p.age} onChange={(v) => set("age", v)} unit="лет" min={18} max={110} /></div>
              </>
            )}
            {step === 1 && (
              <>
                <div className="grid sm:grid-cols-2 gap-5">
                  <Stepper label="Рост" value={p.height} onChange={(v) => set("height", v)} unit="см" min={120} max={220} />
                  <Stepper label="Вес" value={p.weight} onChange={(v) => set("weight", v)} unit="кг" min={30} max={250} />
                </div>
                <p className="text-base text-slate-600">Рост нужен, чтобы подсказать нужную высоту трости и ходунков.</p>
              </>
            )}
            {step === 2 && <Choice label="Активность" opts={["Лежачий", "Малоподвижный", "Активный"] as Activity[]} value={p.activity} onChange={(v) => set("activity", v)} cols={3} />}
            {step === 3 && <Choice label="Оперируемая нога" opts={["Правая", "Левая"] as Side[]} value={p.side} onChange={(v) => set("side", v)} cols={2} />}
            {step === 4 && (
              <>
                <div><Q>С кем вы живёте?</Q><Choice label="С кем вы живёте" opts={["Один", "С семьей"] as const} value={p.household} onChange={(v) => set("household", v)} cols={2} /></div>
                <div><Q>Есть ли в доме ступеньки?</Q><Choice label="Ступеньки" opts={["Да", "Нет"] as const} value={p.stairs} onChange={(v) => set("stairs", v)} cols={2} /></div>
                <div><Q>Что у вас в ванной?</Q><Choice label="Ванная" opts={["Ванна", "Душ"] as const} value={p.bath} onChange={(v) => set("bath", v)} cols={2} /></div>
              </>
            )}
            {step === 5 && (
              <>
                <Choice label="Этап" opts={Object.keys(STAGE_OPTIONS)} value={stageName} onChange={(k) => set("stage", STAGE_OPTIONS[k])} />
                <div className="max-w-sm">
                  <TextField
                    label={p.stage === "pre" ? "Запланированная дата операции" : "Дата операции"}
                    icon="calendar"
                    type="date"
                    value={p.surgery_date ?? ""}
                    onChange={(e) => set("surgery_date", e.target.value || null)}
                    hint={dateError ? <span className="text-rose-600 font-bold">{dateError}</span> : "Необязательно. По дате считаем день восстановления."}
                  />
                </div>
              </>
            )}
            {step === 6 && (
              <>
                <p className="text-lg text-slate-600 -mt-2">Укажите близкого человека, который помогает вам. Позвонить ему можно будет в одно нажатие. Шаг можно пропустить.</p>
                <div className="grid sm:grid-cols-2 gap-5">
                  <TextField label="Имя помощника" icon="heart" value={p.caregiver_name ?? ""} onChange={(e) => set("caregiver_name", e.target.value)} placeholder="Например, дочь Анна" maxLength={80} />
                  <TextField
                    label="Телефон помощника"
                    icon="phone"
                    inputMode="tel"
                    value={p.caregiver_phone ?? ""}
                    onChange={(e) => set("caregiver_phone", formatPhone(e.target.value))}
                    placeholder="+7 (900) 123-45-67"
                    hint={phoneError ? <span className="text-rose-600 font-bold">{phoneError}</span> : undefined}
                  />
                </div>
              </>
            )}
          </div>

          {save.error && <div className="mt-6"><ErrorBanner message={save.error.message} /></div>}

          <div className="mt-10 flex items-center justify-between gap-4">
            <OutlineBtn onClick={() => (step ? setStep(step - 1) : navigate("/profile"))} className={`border-slate-300 text-slate-600 min-w-40 ${step === 0 && !editing ? "invisible" : ""}`}>
              <Icon n="back" className="w-5 h-5" /> Назад
            </OutlineBtn>
            <PrimaryBtn onClick={next} disabled={!!stepError || save.isPending} className="min-w-64">
              {save.isPending ? "Сохраняем…" : last ? (editing ? "Сохранить ответы" : "Показать мой план") : "Далее"} <Icon n="right" />
            </PrimaryBtn>
          </div>
        </section>
      </div>
    </div>
  );
}
