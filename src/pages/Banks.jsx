import { useMemo, useState } from "react";
import {
  Landmark,
  Plus,
  Search,
  FileSpreadsheet,
  ArrowUpRight,
  X,
  Calendar,
  Download,
} from "lucide-react";
import * as XLSX from "xlsx";
import {
  usePayGest,
  filterPaymentsByPeriod,
} from "../context/PayGestContext";

const PERIOD_OPTIONS = [
  { value: "all", label: "Todo o histórico" },
  { value: "7d", label: "Últimos 7 dias" },
  { value: "30d", label: "Últimos 30 dias" },
  { value: "month", label: "Este mês" },
  { value: "custom", label: "Intervalo personalizado" },
];

function Banks() {
  const { payments, banks, addBank } = usePayGest();

  const [search, setSearch] = useState("");
  const [selectedBank, setSelectedBank] = useState(null);
  const [period, setPeriod] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newName, setNewName] = useState("");
  const [bankError, setBankError] = useState("");

  const formatMoney = (amount, currency = "AOA") =>
    new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);

  const summaries = useMemo(() => {
    return banks.map((bank) => {
      const bankPayments = payments.filter((p) => p.bank === bank.code);
      const totalAmount = bankPayments.reduce(
        (acc, p) => acc + Number(p.amount || 0),
        0
      );
      return {
        ...bank,
        count: bankPayments.length,
        totalAmount,
        lastDate: bankPayments[0]?.date || "Sem movimentações",
      };
    });
  }, [banks, payments]);

  const filteredBanks = summaries.filter((bank) => {
    const q = search.toLowerCase();
    return (
      bank.code.toLowerCase().includes(q) || bank.name.toLowerCase().includes(q)
    );
  });

  const totalMovements = summaries.reduce((acc, b) => acc + b.count, 0);

  const extractMovements = useMemo(() => {
    if (!selectedBank) return [];
    const byBank = payments.filter((p) => p.bank === selectedBank.code);
    return filterPaymentsByPeriod(byBank, period, startDate, endDate);
  }, [selectedBank, payments, period, startDate, endDate]);

  function handleExportExtract() {
    if (!selectedBank || extractMovements.length === 0) return;

    const rows = extractMovements.map((item) => ({
      Data: item.date,
      Referência: item.reference,
      Pagador: item.payer,
      Beneficiário: item.beneficiary,
      Banco: item.bank,
      Canal: item.channel,
      Moeda: item.currency || "AOA",
      Valor: Number(item.amount || 0),
      Estado: item.status || "Pendente",
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Extrato_${selectedBank.code}`);
    XLSX.writeFile(wb, `extrato-${selectedBank.code.toLowerCase()}-${period}.xlsx`);
  }

  function handleAddBank(e) {
    e.preventDefault();
    const res = addBank({ code: newCode, name: newName });
    if (!res.ok) {
      setBankError(res.message);
      return;
    }
    setBankError("");
    setNewCode("");
    setNewName("");
    setAddModalOpen(false);
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Bancos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Bancos cadastrados para controlo de pagamentos, volume registado e extratos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setBankError("");
            setAddModalOpen(true);
          }}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Adicionar banco
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Bancos Cadastrados
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <Landmark className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {banks.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Disponíveis no registo de pagamentos
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Movimentações Registadas
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {totalMovements}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Somatório automático dos pagamentos lançados
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="flex h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-slate-500 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            placeholder="Pesquisar banco por sigla ou nome..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredBanks.map((bank) => (
          <article
            key={bank.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:border-blue-200"
          >
            <div>
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-900 text-xs font-extrabold tracking-wide text-white">
                  {bank.code}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-slate-900">
                    {bank.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Último registo:{" "}
                    <span className="tabular-nums">{bank.lastDate}</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5">
                <div>
                  <span className="block text-[11px] font-medium text-slate-400">
                    Movimentações
                  </span>
                  <p className="mt-0.5 text-lg font-bold text-slate-900 tabular-nums">
                    {bank.count}
                  </p>
                </div>
                <div>
                  <span className="block text-[11px] font-medium text-slate-400">
                    Total registado
                  </span>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                    {formatMoney(bank.totalAmount)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  setSelectedBank(bank);
                  setPeriod("all");
                }}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-blue-50 px-3 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Ver extrato e periodicidade
              </button>
            </div>
          </article>
        ))}
      </div>

      {selectedBank && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Extrato — {selectedBank.code} ({selectedBank.name})
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {extractMovements.length} movimentação(ões) no período selecionado.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBank(null)}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-4 flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-end gap-3">
                <div className="min-w-[200px]">
                  <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Periodicidade
                  </label>
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
                  >
                    {PERIOD_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {period === "custom" && (
                  <>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        De
                      </label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Até
                      </label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-slate-800"
                      />
                    </div>
                  </>
                )}
              </div>

              <button
                type="button"
                disabled={extractMovements.length === 0}
                onClick={handleExportExtract}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Download className="h-4 w-4" />
                Exportar Excel
              </button>
            </div>

            <div className="flex-1 overflow-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="border-b border-slate-200 px-3 py-2.5">Data</th>
                    <th className="border-b border-slate-200 px-3 py-2.5">Referência</th>
                    <th className="border-b border-slate-200 px-3 py-2.5">Pagador</th>
                    <th className="border-b border-slate-200 px-3 py-2.5">Beneficiário</th>
                    <th className="border-b border-slate-200 px-3 py-2.5">Canal</th>
                    <th className="border-b border-slate-200 px-3 py-2.5 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {extractMovements.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-3 py-2.5 tabular-nums text-slate-500">
                        {item.date}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-slate-800">
                        {item.reference}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-slate-700">
                        {item.payer}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-800">
                        {item.beneficiary}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                        {item.channel}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                        {formatMoney(item.amount, item.currency)}
                      </td>
                    </tr>
                  ))}
                  {extractMovements.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        Nenhuma movimentação encontrada para este banco no período selecionado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {addModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleAddBank}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-900">
                Adicionar banco
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {bankError && (
              <p className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {bankError}
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Sigla
                </label>
                <input
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  placeholder="Ex: SOL"
                  required
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm uppercase outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Nome do banco
                </label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: Banco Sol"
                  required
                  className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="h-10 rounded-xl bg-slate-100 px-4 text-sm font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-10 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

export default Banks;
