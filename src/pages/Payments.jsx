import { useState, useEffect } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";

import paymentsData from "../data/payments";
import SearchFilters from "../components/SearchFilter";
import PaymentsTable from "../components/PaymentsTable";
import PaymentModal from "../components/PaymentsModal";
import PaymentDetailsModal from "../components/paymentsDetailModal";
import ExcellReader from "../components/excellReader";

function Payments() {
  const [payments, setPayments] = useState(paymentsData);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [bank, setBank] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const [modalMode, setModalMode] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const filteredPayments = payments.filter((payment) => {
    const query = search.toLowerCase();
    const searchMatch =
      payment.reference.toLowerCase().includes(query) ||
      payment.payer.toLowerCase().includes(query) ||
      payment.beneficiary.toLowerCase().includes(query);

    const statusMatch = status === "" || payment.status === status;
    const bankMatch = bank === "" || payment.bank === bank;

    return searchMatch && statusMatch && bankMatch;
  });

  const totalPages = Math.ceil(filteredPayments.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPayments = filteredPayments.slice(indexOfFirstItem, indexOfLastItem);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, status, bank, itemsPerPage]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  function clearFilters() {
    setSearch("");
    setStatus("");
    setBank("");
  }

  function openCreateModal() {
    setSelectedPayment(null);
    setModalMode("create");
  }

  function openEditModal(payment) {
    setDetailsOpen(false);
    setSelectedPayment(payment);
    setModalMode("edit");
  }

  function openDetails(payment) {
    setSelectedPayment(payment);
    setDetailsOpen(true);
  }

  function savePayment(payment) {
    if (modalMode === "edit") {
      setPayments((previous) =>
        previous.map((item) => (item.id === payment.id ? payment : item))
      );
    } else {
      setPayments((previous) => [payment, ...previous]);
      setCurrentPage(1);
    }
    setModalMode(null);
    setSelectedPayment(null);
  }

  function handleExcelImport(excelData) {
    const importedPayments = excelData.map((row) => ({
      id: Date.now() + Math.random(),
      reference: String(row.Referência || ""),
      payer: String(row.Pagador || ""),
      beneficiary: String(row.Beneficiário || ""),
      amount: Number(row.Valor) || 0,
      bank: String(row.Banco || ""),
      channel: String(row.Canal || ""),
      date: String(row.Data || ""),
      currency: String(row.Moeda || "AOA"),
      status: "Pendente",
    }));

    setPayments((prev) => [...importedPayments, ...prev]);
    setCurrentPage(1);
  }

  return (
    <section className="flex flex-col gap-6">
      {/* Cabeçalho da Página */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Pagamentos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Consulte, filtre e gerencie todos os pagamentos do sistema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ExcellReader onImport={handleExcelImport} />

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Novo Pagamento
          </button>
        </div>
      </div>

      {/* Filtros */}
      <SearchFilters
        search={search}
        setSearch={setSearch}
        status={status}
        setStatus={setStatus}
        bank={bank}
        setBank={setBank}
        onClear={clearFilters}
      />

      {/* Tabela */}
      <PaymentsTable
        payments={currentPayments}
        onView={openDetails}
        onEdit={openEditModal}
      />

      {/* Paginação */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-3.5 shadow-sm sm:flex-row sm:items-center">
        <p className="text-xs text-slate-500">
          Mostrando{" "}
          <span className="font-semibold text-slate-700">
            {filteredPayments.length === 0 ? 0 : indexOfFirstItem + 1}
          </span>{" "}
          a{" "}
          <span className="font-semibold text-slate-700">
            {Math.min(indexOfLastItem, filteredPayments.length)}
          </span>{" "}
          de{" "}
          <span className="font-semibold text-slate-700">
            {filteredPayments.length}
          </span>{" "}
          pagamentos
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={itemsPerPage}
            onChange={(e) => setItemsPerPage(Number(e.target.value))}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
          >
            <option value={5}>5 por página</option>
            <option value={10}>10 por página</option>
            <option value={20}>20 por página</option>
            <option value={50}>50 por página</option>
          </select>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Anterior
            </button>

            <span className="px-2 text-xs font-medium text-slate-600 tabular-nums">
              {totalPages === 0 ? 0 : currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((page) => page + 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Seguinte
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal de Registo / Edição */}
      {modalMode && (
        <PaymentModal
          key={selectedPayment?.id || "new"}
          initialData={selectedPayment}
          onClose={() => {
            setModalMode(null);
            setSelectedPayment(null);
          }}
          onSave={savePayment}
        />
      )}

      {/* Modal de Detalhes */}
      {detailsOpen && (
        <PaymentDetailsModal
          payment={selectedPayment}
          onClose={() => setDetailsOpen(false)}
          onEdit={openEditModal}
        />
      )}
    </section>
  );
}

export default Payments;
