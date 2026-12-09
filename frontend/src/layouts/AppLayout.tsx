import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { Icon } from "../components/Icon";
import { Logo } from "../components/Logo";
import { useMe, useProfile } from "../api/hooks";
import { api } from "../api/endpoints";
import { useAuth } from "../store/auth";
import { STAGE_META } from "../lib/stages";

const NAV = [
  { to: "/", label: "Главная", icon: "home", end: true },
  { to: "/roadmap", label: "Мой путь", icon: "route" },
  { to: "/exercises", label: "Упражнения", icon: "run" },
  { to: "/home-prep", label: "Подготовка дома", icon: "tool" },
  { to: "/library", label: "Библиотека", icon: "book" },
  { to: "/caregiver", label: "Для близких", icon: "heart" },
  { to: "/profile", label: "Профиль", icon: "user" },
];

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `h-13 rounded-2xl px-4 flex items-center gap-3 text-lg font-bold transition ${isActive ? "bg-brand/10 text-brand" : "text-slate-600 hover:bg-slate-50 hover:text-ink"}`;

export function AppLayout() {
  const { data: me } = useMe();
  const { data: profile } = useProfile();
  const logout = useAuth((s) => s.logout);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const onLogout = async () => {
    try {
      await api.logout();
    } catch {
      /* даже если сервер недоступен, выходим локально */
    }
    logout();
    qc.clear();
    navigate("/login");
  };

  const meta = profile ? STAGE_META[profile.stage] : null;
  const caregiverHref = profile?.caregiver_phone ? `tel:${profile.caregiver_phone}` : null;

  return (
    <div className="min-h-dvh">
      {/* Боковая панель навигации (десктоп) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-72 flex-col bg-white/95 backdrop-blur border-r border-slate-200/80 px-5 py-7 z-30">
        <div className="px-2"><Logo /></div>

        <div className="mt-7 rounded-3xl bg-gradient-to-br from-brand to-teal text-white p-4 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-white/25 text-xl font-extrabold flex items-center justify-center shrink-0">
            {me?.name?.[0]?.toUpperCase() ?? "·"}
          </div>
          <div className="min-w-0">
            <div className="font-extrabold text-lg leading-tight truncate">{me?.name ?? "…"}</div>
            {meta && <div className="text-sm font-bold opacity-90">Этап: {meta.label}</div>}
          </div>
        </div>

        <nav className="mt-6 grid gap-1" aria-label="Основная навигация">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkCls}>
              <Icon n={n.icon} className="w-6 h-6 shrink-0" />
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto grid gap-2">
          {caregiverHref ? (
            <a href={caregiverHref} className="h-13 rounded-2xl bg-rose-50 text-rose-800 px-4 flex items-center gap-3 font-bold hover:bg-rose-100">
              <Icon n="phone" className="w-6 h-6 shrink-0" />
              <span className="leading-tight">Позвонить помощнику<span className="block text-sm font-semibold opacity-80">{profile?.caregiver_name}</span></span>
            </a>
          ) : (
            <NavLink to="/onboarding?step=6" className="h-13 rounded-2xl bg-rose-50 text-rose-800 px-4 flex items-center gap-3 font-bold hover:bg-rose-100">
              <Icon n="phone" className="w-6 h-6 shrink-0" />
              Добавить помощника
            </NavLink>
          )}
          <button type="button" onClick={onLogout} className="h-12 rounded-2xl px-4 flex items-center gap-3 text-slate-500 font-bold hover:bg-slate-50 hover:text-ink">
            <Icon n="logout" className="w-6 h-6 shrink-0" /> Выйти
          </button>
        </div>
      </aside>

      {/* Верхняя панель для узких окон */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-5 py-3">
        <div className="flex items-center justify-between">
          <Logo />
          <button type="button" onClick={onLogout} className="text-slate-500 font-bold flex items-center gap-2"><Icon n="logout" /> Выйти</button>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `h-11 px-4 shrink-0 rounded-full flex items-center gap-2 font-bold ${isActive ? "bg-brand text-white" : "bg-slate-100 text-slate-600"}`}>
              <Icon n={n.icon} className="w-5 h-5" /> {n.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="lg:pl-72">
        <div className="max-w-[1240px] mx-auto px-6 lg:px-10 py-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
