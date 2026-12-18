import { Eye, Pencil, FileText, Inbox } from "lucide-react";
import StatusBadge from "./StatusBadge";

function PaymentsTable({ payments, onView, onEdit }) {
  const formatMoney = (amount) =>
    new Intl.NumberFormat("pt-AO", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[1050px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="whitespace-nowrap px-4 py-3.5">Referência</th>
              <th className="whitespace-nowrap px-4 py-3.5">Pagador</th>
              <th className="whitespace-nowrap px-4 py-3.5">Beneficiário</th>
              <th className="whitespace-nowrap px-4 py-3.5 text-right">Valor</th>
              <th className="whitespace-nowrap px-4 py-3.5">Moeda</th>
              <th className="whitespace-nowrap px-4 py-3.5">Data</th>
              <th className="whitespace-nowrap px-4 py-3.5">Banco</th>
              <th className="whitespace-nowrap px-4 py-3.5">Canal</th>
              <th className="whitespace-nowrap px-4 py-3.5">Estado</th>
              <th className="whitespace-nowrap px-4 py-3.5 text-right">Ações</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className="transition-colors hover:bg-blue-50/40"
              >
                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center gap-2.5 font-semibold text-slate-900">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-xs">{payment.reference}</span>
                  </div>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-800">
                  {payment.payer}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                  {payment.beneficiary}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                  {formatMoney(payment.amount)}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {payment.currency}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 tabular-nums">
                  {payment.date}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {payment.bank}
                  </span>
                </td>

                <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-600">
                  {payment.channel}
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <StatusBadge status={payment.status} />
                </td>

                <td className="whitespace-nowrap px-4 py-3.5">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      title="Ver detalhes"
                      aria-label={`Ver detalhes de ${payment.reference}`}
                      onClick={() => onView(payment)}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
                    >
                      <Eye className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      title="Editar pagamento"
                      aria-label={`Editar ${payment.reference}`}
                      onClick={() => onEdit(payment)}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 active:scale-95"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {payments.length === 0 && (
        <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
          <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
            <Inbox className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-700">
            Nenhum pagamento encontrado
          </p>
          <p className="text-xs text-slate-500">
            Tenta ajustar os filtros de pesquisa ou registar um novo pagamento.
          </p>
        </div>
      )}
    </div>
  );
}

export default PaymentsTable;
