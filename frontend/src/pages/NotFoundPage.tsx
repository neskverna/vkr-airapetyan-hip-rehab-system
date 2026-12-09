import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="rounded-[2rem] bg-white card-shadow p-12 text-center">
      <h1 className="text-4xl font-extrabold">Страница не найдена</h1>
      <p className="text-lg text-slate-600 mt-2">Такой страницы нет. Вернитесь на главную.</p>
      <Link to="/" className="inline-flex mt-6 h-14 px-6 rounded-2xl bg-brand text-white text-lg font-bold items-center">На главную</Link>
    </div>
  );
}
