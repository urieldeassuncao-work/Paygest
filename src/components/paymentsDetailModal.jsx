import { X, FileText, CalendarDays, Landmark } from "lucide-react";
import StatusBadge from "./StatusBadge";

function PaymentDetailsModal({ payment, onClose, onEdit }) {
  if (!payment) return null;

  const formatMoney = (amount, currency) =>
    new Intl.NumberFormat("pt-AO", {
      style: "currency",
      currency: currency || "AOA",
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Detalhes do Pagamento
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Informações completas da operação.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Referência + Estado */}
        <div className="my-5 flex flex-wrap items-center gap-4 rounded-xl border border-slate-200/80 bg-slate-50/80 px-4 py-3.5">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
            <FileText className="h-5 w-5" />
          </div>

          <div className="min-w-0 flex-1">
            <small className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Referência do pagamento
            </small>
            <h3 className="truncate text-sm font-semibold text-slate-900">
              {payment.reference}
            </h3>
          </div>

          <StatusBadge status={payment.status} />
        </div>

        {/* Secções */}
        <div className="space-y-5">
          <section>
            <h3 className="mb-2.5 border-b border-slate-100 pb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Informações da operação
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <small className="block text-[11px] font-medium text-slate-400">
                  Pagador
                </small>
                <strong className="mt-1 block text-sm font-semibold text-slate-800">
                  {payment.payer}
                </strong>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <small className="block text-[11px] font-medium text-slate-400">
                  Beneficiário
                </small>
                <strong className="mt-1 block text-sm font-semibold text-slate-800">
                  {payment.beneficiary}
                </strong>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <small className="block text-[11px] font-medium text-slate-400">
                  Valor
                </small>
                <strong className="mt-1 block text-sm font-bold text-slate-900 tabular-nums">
                  {formatMoney(payment.amount, payment.currency)}
                </strong>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <small className="block text-[11px] font-medium text-slate-400">
                  Moeda
                </small>
                <strong className="mt-1 block text-sm font-semibold text-slate-800">
                  {payment.currency}
                </strong>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-2.5 border-b border-slate-100 pb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Informações bancárias
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <small className="block text-[11px] font-medium text-slate-400">
                  Banco do pagamento
                </small>
                <strong className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Landmark className="h-4 w-4 text-slate-400" />
                  {payment.bank}
                </strong>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <small className="block text-[11px] font-medium text-slate-400">
                  Canal
                </small>
                <strong className="mt-1 block text-sm font-semibold text-slate-800">
                  {payment.channel}
                </strong>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-2.5 border-b border-slate-100 pb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Data e registo
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <small className="block text-[11px] font-medium text-slate-400">
                  Data do pagamento
                </small>
                <strong className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800 tabular-nums">
                  <CalendarDays className="h-4 w-4 text-slate-400" />
                  {payment.date}
                </strong>
              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                <small className="block text-[11px] font-medium text-slate-400">
                  Identificador interno
                </small>
                <strong className="mt-1 block font-mono text-xs font-semibold text-slate-700">
                  #{payment.id}
                </strong>
              </div>
            </div>
          </section>
        </div>

        {/* Rodapé */}
        <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-slate-100 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
          >
            Fechar
          </button>

          <button
            type="button"
            onClick={() => onEdit(payment)}
            className="h-10 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98]"
          >
            Editar pagamento
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentDetailsModal;
