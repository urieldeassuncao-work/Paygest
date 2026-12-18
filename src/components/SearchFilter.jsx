import { Search, RefreshCw } from "lucide-react";

function SearchFilter({
  search,
  setSearch,
  status,
  setStatus,
  bank,
  setBank,
  onClear,
}) {
  const fieldClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-800 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";

  return (
    <div className="grid grid-cols-1 items-end gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-12">
      {/* Pesquisa */}
      <div className="lg:col-span-5">
        <label
          htmlFor="filter-search"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Pesquisar
        </label>
        <div className="flex h-11 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-500 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            id="filter-search"
            type="text"
            placeholder="Nome, referência, NIF..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
          />
        </div>
      </div>

      {/* Estado */}
      <div className="lg:col-span-3">
        <label
          htmlFor="filter-status"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Estado
        </label>
        <select
          id="filter-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={fieldClass}
        >
          <option value="">Todos</option>
          <option value="Confirmado">Confirmado</option>
          <option value="Pendente">Pendente</option>
          <option value="Conciliado">Conciliado</option>
          <option value="Em Validação">Em Validação</option>
          <option value="Em Investigação">Em Investigação</option>
          <option value="Rejeitado">Rejeitado</option>
        </select>
      </div>

      {/* Banco */}
      <div className="lg:col-span-2">
        <label
          htmlFor="filter-bank"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Banco
        </label>
        <select
          id="filter-bank"
          value={bank}
          onChange={(e) => setBank(e.target.value)}
          className={fieldClass}
        >
          <option value="">Todos</option>
          <option value="BAI">BAI</option>
          <option value="BFA">BFA</option>
          <option value="BNA">BNA</option>
          <option value="BCI">BCI</option>
          <option value="BCA">BCA</option>
          <option value="BIC">BIC</option>
        </select>
      </div>

      {/* Limpar */}
      <div className="lg:col-span-2">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100 active:scale-[0.99]"
        >
          <RefreshCw className="h-4 w-4 text-slate-500" />
          Limpar
        </button>
      </div>
    </div>
  );
}

export default SearchFilter;
