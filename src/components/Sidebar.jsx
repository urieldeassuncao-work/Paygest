import { NavLink } from "react-router-dom";
import LogoMark from "./LogoMark";
import {
  CreditCard,
  Users,
  Landmark,
  RefreshCw,
  ChartNoAxesColumn,
  Settings,
  LogOut,
} from "lucide-react";

const MENU_ITEMS = [
  { to: "/pagamentos", name: "Pagamentos", icon: CreditCard },
  { to: "/pessoas", name: "Pessoas", icon: Users },
  { to: "/bancos", name: "Bancos", icon: Landmark },
  { to: "/reconciliacao", name: "Reconciliação", icon: RefreshCw },
  { to: "/relatorios", name: "Relatórios", icon: ChartNoAxesColumn },
  { to: "/configuracoes", name: "Configurações", icon: Settings },
];

function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-20 shrink-0 flex-col bg-[#0F172A] px-3 py-6 text-white md:flex lg:w-60 lg:px-4">
      <div className="mb-10 flex items-center justify-center gap-3 px-1 lg:justify-start">
        <LogoMark className="h-10 w-10 shrink-0 drop-shadow-sm" />
        <div className="hidden min-w-0 lg:block">
          <h2 className="truncate text-lg font-bold tracking-tight">
            Pay<span className="text-[#34D399]">Gest</span>
          </h2>
          <span className="block truncate text-[11px] text-slate-300">
            Gestão de Pagamentos
          </span>
        </div>
      </div>

      <nav aria-label="Menu principal" className="flex flex-1 flex-col gap-1.5">
        {MENU_ITEMS.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center justify-center gap-3.5 rounded-xl px-3 py-3 text-sm font-medium transition lg:justify-start ${
                  isActive
                    ? "bg-linear-to-br from-[#0F766E] to-[#2563EB] text-white shadow-sm shadow-teal-900/30"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="hidden truncate lg:inline">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-white/10 pt-5">
        <div className="mb-3 flex items-center justify-center gap-3 px-1 lg:justify-start">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-600 text-xs font-semibold text-white">
            A
          </div>
          <div className="hidden min-w-0 lg:block">
            <strong className="block truncate text-xs font-semibold text-white">
              Administrador
            </strong>
            <small className="block truncate text-[11px] text-slate-400">
              Admin@empresa.ao
            </small>
          </div>
        </div>

        <button
          type="button"
          className="flex w-full items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-red-500/15 hover:text-red-300 lg:justify-start"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span className="hidden lg:inline">Sair</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;