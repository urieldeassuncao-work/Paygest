import { useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  CreditCard,
  Users,
  Landmark,
  RefreshCw,
  ChartNoAxesColumn,
  Settings,
  LogOut,
  X,
} from "lucide-react";
import LogoMark from "./LogoMark";
import { useAuth } from "../context/AuthContext";

const MENU_ITEMS = [
  { to: "/pagamentos", name: "Pagamentos", icon: CreditCard },
  { to: "/pessoas", name: "Pessoas", icon: Users },
  { to: "/bancos", name: "Bancos", icon: Landmark },
  { to: "/reconciliacao", name: "Reconciliação", icon: RefreshCw },
  { to: "/relatorios", name: "Relatórios", icon: ChartNoAxesColumn },
  { to: "/configuracoes", name: "Configurações", icon: Settings },
];

/**
 * Conteúdo partilhado entre a barra fixa (desktop/tablet) e a gaveta (mobile).
 * `expanded` mostra sempre os textos; caso contrário só aparecem em ecrãs lg.
 */
function SidebarContent({ expanded, user, onNavigate, onLogout }) {
  const block = expanded ? "block" : "hidden lg:block";
  const inline = expanded ? "inline" : "hidden lg:inline";
  const justify = expanded ? "justify-start" : "justify-center lg:justify-start";

  return (
    <>
      <div className={`mb-10 flex items-center gap-3 px-1 ${justify}`}>
        <LogoMark className="h-10 w-10 shrink-0 drop-shadow-sm" />
        <div className={`min-w-0 ${block}`}>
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
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3.5 rounded-xl px-3 py-3 text-sm font-medium transition ${justify} ${
                  isActive
                    ? "bg-linear-to-br from-[#0F766E] to-[#2563EB] text-white shadow-sm shadow-teal-900/30"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className={`truncate ${inline}`}>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-white/10 pt-5">
        <div className={`mb-3 flex items-center gap-3 px-1 ${justify}`}>
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-600 text-xs font-semibold text-white">
            {(user?.name || "A").charAt(0).toUpperCase()}
          </div>
          <div className={`min-w-0 ${block}`}>
            <strong className="block truncate text-xs font-semibold text-white">
              {user?.name || "Administrador"}
            </strong>
            <small className="block truncate text-[11px] text-slate-400">
              {user?.email || ""}
            </small>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-red-500/15 hover:text-red-300 ${justify}`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span className={inline}>Sair</span>
        </button>
      </div>
    </>
  );
}

function Sidebar({ mobileOpen = false, onCloseMobile = () => {} }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    onCloseMobile();
    logout();
    navigate("/login", { replace: true });
  }

  // Gaveta mobile: fecha com Esc e bloqueia o scroll da página enquanto aberta
  useEffect(() => {
    if (!mobileOpen) return undefined;

    const onKeyDown = (e) => {
      if (e.key === "Escape") onCloseMobile();
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop / tablet */}
      <aside className="sticky top-0 hidden h-screen w-20 shrink-0 flex-col bg-[#0F172A] px-3 py-6 text-white md:flex lg:w-60 lg:px-4">
        <SidebarContent
          expanded={false}
          user={user}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile: gaveta */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            onClick={onCloseMobile}
            aria-hidden="true"
            className="absolute inset-0 bg-slate-900/50 opacity-100 backdrop-blur-sm transition-opacity duration-200 starting:opacity-0"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] translate-x-0 flex-col bg-[#0F172A] px-4 py-6 text-white shadow-2xl transition-transform duration-200 starting:-translate-x-full"
          >
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fechar menu"
              className="absolute right-3 top-4 grid h-9 w-9 place-items-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <SidebarContent
              expanded
              user={user}
              onNavigate={onCloseMobile}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;