import { Icon } from "./Icon";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 font-extrabold text-2xl ${light ? "text-white" : "text-brand"}`}>
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${light ? "bg-white text-brand" : "bg-brand text-white"}`}>
        <Icon n="shield" className="w-5 h-5" />
      </span>
      Мой Шаг
    </div>
  );
}
