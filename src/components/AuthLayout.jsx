import { ShieldCheck, RefreshCw, ChartNoAxesColumn } from "lucide-react";
import LogoMark from "./LogoMark";

const FEATURES = [
  { icon: ShieldCheck, text: "Controlo total sobre todos os pagamentos" },
  { icon: RefreshCw, text: "Reconciliação bancária simplificada" },
  { icon: ChartNoAxesColumn, text: "Relatórios por banco, estado e período" },
];

/** Estrutura partilhada das páginas de autenticação (login, recuperar senha). */
function AuthLayout({ children }) {
  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-brand-navy p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#0F766E]/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-24 h-[28rem] w-[28rem] rounded-full bg-[#2563EB]/30 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <LogoMark className="h-11 w-11" />
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              Pay<span className="text-[#34D399]">Gest</span>
            </h2>
            <span className="block text-xs text-slate-300">
              Gestão de Pagamentos
            </span>
          </div>
        </div>

        <div className="relative max-w-md">
          <h1 className="text-4xl font-bold leading-tight tracking-tight">
            Pagamentos organizados,{" "}
            <span className="text-[#34D399]">conciliados</span> e sempre à mão.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            Registe, importe e acompanhe cada transação entre bancos num só
            lugar.
          </p>

          <ul className="mt-8 space-y-3.5">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3 text-sm text-slate-200"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-[#34D399]">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">
          © {new Date().getFullYear()} PayGest. Todos os direitos reservados.
        </p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <LogoMark className="h-10 w-10" />
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Pay<span className="text-brand-teal">Gest</span>
            </h2>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;