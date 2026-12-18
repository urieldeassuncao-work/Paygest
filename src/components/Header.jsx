import { Search, Bell, CalendarDays } from "lucide-react";

function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* Pesquisa Global */}
      <div className="flex h-11 w-full max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 text-slate-500 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
        <Search className="h-4 w-4 shrink-0 text-slate-400" />
        <input
          type="text"
          placeholder="Pesquisar por referência, pagador, beneficiário..."
          className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
        />
      </div>

      {/* Ações */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-5">
        <button
          type="button"
          aria-label="Notificações"
          className="relative grid h-10 w-10 place-items-center rounded-xl border border-slate-200/80 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
            3
          </span>
        </button>

        <button
          type="button"
          className="hidden items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-700 shadow-2xs transition hover:bg-slate-50 sm:inline-flex"
        >
          <CalendarDays className="h-4 w-4 text-slate-400" />
          <span className="tabular-nums">29/09/2025 - 29/10/2025</span>
        </button>
      </div>
    </header>
  );
}

export default Header;
