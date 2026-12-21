import { useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, Bell, CalendarDays } from "lucide-react";
import { usePayGest } from "../context/PayGestContext";

function Header({ onOpenMenu }) {
  const { globalSearch, setGlobalSearch, payments } = usePayGest();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const pendingCount = payments.filter((p) => p.status === "Pendente").length;

  function handleSearchChange(e) {
    const value = e.target.value;
    setGlobalSearch(value);
    if (value.trim() && pathname !== "/pagamentos") {
      navigate("/pagamentos");
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:gap-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Abrir menu de navegação"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex h-11 w-full max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-slate-500 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={globalSearch}
            onChange={handleSearchChange}
            placeholder="Pesquisar por referência, pagador, beneficiário..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={() => navigate("/pagamentos")}
          aria-label="Pagamentos pendentes"
          className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <Bell className="h-5 w-5" />
          {pendingCount > 0 && (
            <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate("/relatorios")}
          className="hidden items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
        >
          <CalendarDays className="h-4 w-4 text-slate-400" />
          <span className="tabular-nums">Histórico ativo</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
