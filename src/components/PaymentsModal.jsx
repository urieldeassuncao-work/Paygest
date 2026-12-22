import { useState } from "react";
import { X } from "lucide-react";
import { usePayGest } from "../context/PayGestContext";
import { useSettings } from "../context/SettingsContext";

function PaymentsModal({ onClose, onSave, initialData }) {
  const isEditing = Boolean(initialData);
  const { banks } = usePayGest();
  const { settings } = useSettings();
  const currency = initialData?.currency || settings.defaultCurrency;

  const [form, setForm] = useState(() => ({
    reference: initialData?.reference || "",
    payer: initialData?.payer || "",
    beneficiary: initialData?.beneficiary || "",
    amount: initialData?.amount || "",
    bank: initialData?.bank || "",
    channel: initialData?.channel || "",
    date: initialData?.date || "",
  }));

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (Number(form.amount) <= 0) {
      alert("Introduza um valor válido.");
      return;
    }

    onSave({
      ...initialData,
      ...form,
      id: initialData?.id || Date.now(),
      amount: Number(form.amount),
      currency,
      status: initialData?.status || "Pendente",
    });
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10";
  const labelClass = "mb-1.5 block text-xs font-semibold text-slate-700";

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl">
        {/* Cabeçalho */}
        <div className="mb-6 flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {isEditing ? "Editar Pagamento" : "Novo Pagamento"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditing
                ? "Atualize os dados da transação."
                : "Preencha os dados para registar o pagamento."}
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

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={labelClass}>Referência</label>
            <input
              name="reference"
              value={form.reference}
              onChange={handleChange}
              placeholder="Ex: PAG-2026-0042"
              className={inputClass}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Pagador</label>
              <input
                name="payer"
                value={form.payer}
                onChange={handleChange}
                placeholder="Nome do pagador"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Beneficiário</label>
              <input
                name="beneficiary"
                value={form.beneficiary}
                onChange={handleChange}
                placeholder="Nome do beneficiário"
                className={inputClass}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Valor ({currency})</label>
              <input
                type="number"
                name="amount"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={handleChange}
                placeholder="0.00"
                className={`${inputClass} tabular-nums`}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Banco</label>
              <select
                name="bank"
                value={form.bank}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Selecionar banco</option>
                {banks.map((b) => (
                  <option key={b.id} value={b.code}>
                    {b.code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Canal de pagamento</label>
              <select
                name="channel"
                value={form.channel}
                onChange={handleChange}
                className={inputClass}
                required
              >
                <option value="">Selecionar canal</option>
                <option value="Transferência">Transferência</option>
                <option value="Multicaixa">Multicaixa</option>
                <option value="POS">POS</option>
                <option value="Internet Banking">Internet Banking</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Data do pagamento</label>
              <input
                type="text"
                name="date"
                placeholder="Ex: 16/11/2026 14:30"
                value={form.date}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
          </div>

          {/* Ações */}
          <div className="flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl bg-slate-100 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="h-10 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98]"
            >
              {isEditing ? "Guardar alterações" : "Registar pagamento"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PaymentsModal;