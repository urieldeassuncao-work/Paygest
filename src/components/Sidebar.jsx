import {
  CreditCard,
  Users,
  Landmark,
  RefreshCw,
  ChartNoAxesColumn,
  Settings,
  LogOut,
} from "lucide-react";

function Sidebar() {
  const menuItems = [
    { name: "Pagamentos", icon: CreditCard },
    { name: "Pessoas", icon: Users },
    { name: "Bancos", icon: Landmark },
    { name: "Reconciliação", icon: RefreshCw },
    { name: "Relatórios", icon: ChartNoAxesColumn },
    { name: "Configurações", icon: Settings },
  ];

  return (
    <aside className="sticky top-0 hidden h-screen w-20 shrink-0 flex-col bg-[#101b35] px-3 py-6 text-white md:flex lg:w-60 lg:px-4">
      {/* Marca */}
      <div className="mb-10 flex items-center justify-center gap-3 px-1 lg:justify-start">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-600 text-xl font-extrabold shadow-sm shadow-blue-600/30">
          P
        </div>
        <div className="hidden min-w-0 lg:block">
          <h2 className="truncate text-lg font-bold tracking-tight">PayGest</h2>
          <span className="block truncate text-[11px] text-slate-300">
            Gestão de Pagamentos
          </span>
        </div>
      </div>

      {/* Navegação */}
      <nav className="flex flex-1 flex-col gap-1.5">
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = index === 0;

          return (
            <button
              key={item.name}
              type="button"
              className={`flex items-center justify-center gap-3.5 rounded-xl px-3 py-3 text-sm font-medium transition lg:justify-start ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="hidden truncate lg:inline">{item.name}</span>
            </button>
          );
        })}
      </nav>

      {/* Rodapé */}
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
