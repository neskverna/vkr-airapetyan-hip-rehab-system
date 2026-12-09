import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/endpoints";
import { useAuth } from "../store/auth";
import { Icon } from "../components/Icon";
import { Logo } from "../components/Logo";
import { Illustration } from "../components/Illustration";
import { PrimaryBtn } from "../components/Buttons";
import { TextField } from "../components/Form";
import { ErrorBanner } from "../components/Feedback";
import { formatPhone, phoneDigits } from "../lib/format";

const FEATURES = [
  { icon: "check", text: "План на каждый день под ваш этап восстановления" },
  { icon: "book", text: "Видео и статьи, подобранные по вашим ответам" },
  { icon: "heart", text: "Понятное руководство для близких и помощников" },
];

export function LoginPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState(false);
  const setToken = useAuth((s) => s.setToken);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const login = useMutation({
    mutationFn: () => api.login(phone, name.trim()),
    onSuccess: ({ token, user }) => {
      qc.clear();
      setToken(token);
      navigate(user.has_profile ? "/" : "/onboarding", { replace: true });
    },
  });

  const phoneOk = phoneDigits(phone).length === 10;
  const nameOk = name.trim().length > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (phoneOk && nameOk) login.mutate();
  };

  return (
    <div className="min-h-dvh grid lg:grid-cols-[1.1fr_1fr]">
      {/* Левая часть — приветствие и иллюстрация */}
      <section className="relative hidden lg:flex flex-col justify-between bg-gradient-to-br from-brand-dark via-brand to-teal text-white px-14 py-12 overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/10" aria-hidden />
        <div className="absolute -left-20 bottom-10 w-72 h-72 rounded-full bg-white/5" aria-hidden />
        <Logo light />
        <div className="relative max-w-xl">
          <div className="rounded-[2.5rem] bg-white/95 p-6 w-fit shadow-2xl">
            <Illustration className="w-[340px]" />
          </div>
          <h1 className="text-5xl font-extrabold leading-tight mt-10">Добро пожаловать. Мы рядом на каждом шаге.</h1>
          <p className="text-xl mt-4 opacity-95">Ежедневные подсказки по восстановлению после эндопротезирования тазобедренного сустава.</p>
          <ul className="mt-8 grid gap-3">
            {FEATURES.map((f) => (
              <li key={f.text} className="flex items-center gap-3 text-lg font-bold">
                <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0"><Icon n={f.icon} className="w-5 h-5" /></span>
                {f.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-base opacity-80">Приложение даёт общие рекомендации и не заменяет консультацию врача.</p>
      </section>

      {/* Правая часть — форма входа */}
      <section className="flex items-center justify-center px-6 py-12 bg-gradient-to-b from-[#e3f5f6] to-white">
        <form onSubmit={submit} noValidate className="w-full max-w-md">
          <div className="lg:hidden mb-6"><Logo /></div>
          <div className="lg:hidden mb-6"><Illustration /></div>
          <h2 className="text-4xl font-extrabold">Вход</h2>
          <p className="text-lg text-slate-600 mt-2">Если вы здесь впервые, мы создадим профиль по этому номеру.</p>

          <div className="mt-8 grid gap-5">
            <TextField
              label="Как к вам обращаться?"
              icon="user"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например, Маргарита"
              autoComplete="given-name"
              maxLength={80}
              aria-invalid={touched && !nameOk}
              hint={touched && !nameOk ? <span className="text-rose-600 font-bold">Введите имя</span> : undefined}
            />
            <TextField
              label="Ваш номер телефона"
              icon="phone"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              inputMode="tel"
              autoComplete="tel"
              placeholder="+7 (900) 123-45-67"
              aria-invalid={touched && !phoneOk}
              hint={touched && !phoneOk ? <span className="text-rose-600 font-bold">Введите номер полностью: 10 цифр после +7</span> : undefined}
            />
          </div>

          {login.error && <div className="mt-5"><ErrorBanner message={login.error.message} /></div>}

          <PrimaryBtn type="submit" disabled={login.isPending} className="w-full h-16 text-xl mt-6">
            {login.isPending ? "Входим…" : <>Начать <Icon n="right" /></>}
          </PrimaryBtn>
          <p className="text-base text-slate-500 mt-4 text-center flex items-center justify-center gap-2">
            <Icon n="lock" className="w-4 h-4" /> Ваши данные защищены. Приложение не ставит диагнозы.
          </p>
        </form>
      </section>
    </div>
  );
}
