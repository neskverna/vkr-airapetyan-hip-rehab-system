import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCategories, useMaterial, useMaterials } from "../api/hooks";
import { Card } from "../components/Card";
import { Icon } from "../components/Icon";
import { Modal } from "../components/Modal";
import { PageHeader } from "../components/PageHeader";
import { PrimaryBtn } from "../components/Buttons";
import { ErrorBanner, Spinner } from "../components/Feedback";

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "Все";
  const openId = params.get("item");
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [q, setQ] = useState(search);

  // Поиск отправляем на сервер с небольшой задержкой, а не на каждую букву
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const cats = useCategories();
  const list = useMaterials(category, q);
  const selected = useMaterial(openId);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  const m = selected.data;

  return (
    <div>
      <PageHeader title="Библиотека" sub="Материалы по эндопротезированию тазобедренного сустава, подобранные для вас" />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Категории">
          {(cats.data ?? ["Все"]).map((c) => (
            <button key={c} type="button" role="tab" aria-selected={category === c} onClick={() => update({ category: c === "Все" ? null : c })}
              className={`h-12 px-5 rounded-full text-lg font-bold border-2 transition ${category === c ? "bg-brand border-brand text-white" : "bg-white border-slate-200 hover:border-brand/40"}`}>
              {c}
            </button>
          ))}
        </div>
        <label className="flex items-center h-12 w-80 rounded-full border-2 border-slate-200 bg-white focus-within:border-brand px-4 gap-2">
          <Icon n="search" className="w-5 h-5 text-slate-400 shrink-0" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск по материалам" aria-label="Поиск по материалам" className="flex-1 min-w-0 text-lg outline-none bg-transparent" />
        </label>
      </div>

      {list.isLoading && <Spinner />}
      {list.error && <ErrorBanner message={list.error.message} onRetry={() => list.refetch()} />}
      {list.data && list.data.length === 0 && (
        <div className="rounded-3xl bg-white/70 p-10 text-center text-lg text-slate-600">Ничего не нашлось. Попробуйте другой запрос или категорию.</div>
      )}

      <div className={`grid sm:grid-cols-2 xl:grid-cols-3 gap-6 transition-opacity ${list.isFetching && !list.isLoading ? "opacity-60" : ""}`}>
        {list.data?.map((i) => (
          <Card key={i.id} onClick={() => update({ item: i.id })} className="!p-0 overflow-hidden flex flex-col">
            <div className={`h-36 w-full bg-gradient-to-br ${i.color} flex items-center justify-center text-white relative`}>
              <span className="w-16 h-16 rounded-full bg-white/25 flex items-center justify-center"><Icon n={i.icon} className="w-9 h-9" /></span>
              <span className="absolute top-3 left-3 bg-white/90 text-brand rounded-full px-3 py-1 text-sm font-bold">{i.kind}</span>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="inline-flex items-center gap-1.5 self-start bg-teal/15 text-teal-800 rounded-full px-3 py-1 text-sm font-bold"><Icon n="info" className="w-4 h-4 shrink-0" />{i.why}</div>
              <div className="text-xl font-extrabold mt-3 leading-snug">{i.title}</div>
              <div className="text-base text-slate-500 mt-auto pt-2">{i.category} · {i.duration}</div>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={!!openId} onClose={() => update({ item: null })} label={m?.title ?? "Материал"}>
        {selected.isLoading && <Spinner />}
        {selected.error && <div className="p-8"><ErrorBanner message={selected.error.message} /></div>}
        {m && (
          <>
            <div className={`h-44 bg-gradient-to-br ${m.color} flex items-center justify-center text-white`}>
              <span className="w-20 h-20 rounded-full bg-white/25 flex items-center justify-center"><Icon n={m.icon} className="w-11 h-11" /></span>
            </div>
            <div className="p-8">
              <div className="text-base font-bold text-teal">{m.kind} · {m.duration} · {m.category}</div>
              <h3 className="text-3xl font-extrabold mt-1 leading-tight">{m.title}</h3>
              <div className="mt-3 inline-flex items-center gap-1.5 bg-teal/15 text-teal-800 rounded-full px-3 py-1 text-base font-bold"><Icon n="info" className="w-4 h-4" />{m.why}</div>
              <p className="text-lg text-slate-700 mt-4 leading-relaxed">{m.body}</p>
              <p className="text-base text-slate-500 mt-4">Материал основан на общих клинических рекомендациях. Всегда следуйте указаниям вашего хирурга.</p>
              <PrimaryBtn onClick={() => update({ item: null })} className="mt-6 w-full">Понятно</PrimaryBtn>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
