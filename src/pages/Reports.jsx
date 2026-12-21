import { useMemo, useState } from "react";
import {
  Download,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  CalendarDays,
} from "lucide-react";
import * as XLSX from "xlsx";
import {
  usePayGest,
  filterPaymentsByPeriod,
} from "../context/PayGestContext";

const BANK_COLORS = [
  "bg-blue-600",
  "bg-indigo-500",
  "bg-sky-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-slate-500",
];

function Reports() {
  const { payments, banks } = usePayGest();
  const [period, setPeriod] = useState("all");

  const scopedPayments = useMemo(
    () => filterPaymentsByPeriod(payments, period),
    [payments, period]
  );

  const formatMoney = (amount) =>
    new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency: "AOA",
      maximumFractionDigits: 0,
    }).format(amount);

  const stats = useMemo(() => {
    const totalVolume = scopedPayments.reduce(
      (acc, p) => acc + Number(p.amount || 0),
      0
    );
    const confirmed = scopedPayments.filter(
      (p) => p.status === "Confirmado" || p.status === "Conciliado"
    ).length;
    const pending = scopedPayments.filter(
      (p) => p.status === "Pendente" || p.status === "Em Validação"
    ).length;
    const issues = scopedPayments.filter(
      (p) => p.status === "Em Investigação" || p.status === "Rejeitado"
    ).length;

    const totalCount = scopedPayments.length;
    const successRate = totalCount > 0 ? ((confirmed / totalCount) * 100).toFixed(1) : "0.0";

    const bankVolume = banks
      .map((bank, idx) => {
        const amount = scopedPayments
          .filter((p) => p.bank === bank.code)
          .reduce((acc, p) => acc + Number(p.amount || 0), 0);
        const percent = totalVolume > 0 ? Math.round((amount / totalVolume) * 100) : 0;
        return {
          bank: bank.code,
          amount,
          percent,
          color: BANK_COLORS[idx % BANK_COLORS.length],
        };
      })
      .sort((a, b) => b.amount - a.amount);

    const statusBreakdown = [
      {
        label: "Confirmado / Conciliado",
        count: confirmed,
        percent: totalCount > 0 ? Math.round((confirmed / totalCount) * 100) : 0,
        color: "bg-emerald-500",
      },
      {
        label: "Pendente / Em Validação",
        count: pending,
        percent: totalCount > 0 ? Math.round((pending / totalCount) * 100) : 0,
        color: "bg-blue-500",
      },
      {
        label: "Investigação / Rejeitado",
        count: issues,
        percent: totalCount > 0 ? Math.round((issues / totalCount) * 100) : 0,
        color: "bg-rose-500",
      },
    ];

    return {
      totalVolume,
      confirmed,
      pending,
      issues,
      totalCount,
      successRate,
      bankVolume,
      statusBreakdown,
    };
  }, [scopedPayments, banks]);

  function handleExportSummary() {
    const rows = scopedPayments.map((p) => ({
      Referência: p.reference,
      Pagador: p.payer,
      Beneficiário: p.beneficiary,
      Banco: p.bank,
      Canal: p.channel,
      Data: p.date,
      Moeda: p.currency || "AOA",
      Valor: Number(p.amount || 0),
      Estado: p.status || "Pendente",
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Relatorio_Pagamentos");
    XLSX.writeFile(wb, `relatorio-paygest-${period}.xlsx`);
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Relatórios
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Consolidado automático por banco, estado e exportação em planilha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 shadow-sm">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="bg-transparent pr-1 outline-none"
            >
              <option value="all">Todo o histórico</option>
              <option value="7d">Últimos 7 dias</option>
              <option value="30d">Últimos 30 dias</option>
              <option value="month">Este mês</option>
            </select>
          </div>

          <button
            type="button"
            disabled={scopedPayments.length === 0}
            onClick={handleExportSummary}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Exportar Planilha (.xlsx)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Volume Total
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold text-slate-900 tabular-nums">
            {formatMoney(stats.totalVolume)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.totalCount} pagamento(s) no período
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Taxa de Sucesso
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold text-slate-900 tabular-nums">
            {stats.successRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.confirmed} confirmados/conciliados
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pendentes
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold text-slate-900 tabular-nums">
            {stats.pending}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Pendentes ou em validação
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Incidências
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <AlertCircle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold text-slate-900 tabular-nums">
            {stats.issues}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Em investigação ou rejeitados
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">Volume por Banco</h2>
          <div className="mt-5 space-y-4">
            {stats.bankVolume.map((item) => (
              <div key={item.bank}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{item.bank}</span>
                  <span className="text-slate-500 tabular-nums">
                    {formatMoney(item.amount)} ({item.percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold text-slate-900">
            Distribuição por Estado
          </h2>
          <div className="mt-5 space-y-4">
            {stats.statusBreakdown.map((item) => (
              <div key={item.label}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{item.label}</span>
                  <span className="text-slate-500 tabular-nums">
                    {item.count} ({item.percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Reports;
