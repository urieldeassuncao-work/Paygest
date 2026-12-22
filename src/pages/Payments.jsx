import { useState, useEffect } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";

import { usePayGest } from "../context/PayGestContext";
import { useSettings } from "../context/SettingsContext";
import SearchFilters from "../components/SearchFilter";
import PaymentsTable from "../components/PaymentsTable";
import PaymentModal from "../components/PaymentsModal";
import PaymentDetailsModal from "../components/paymentsDetailModal";
import ExcellReader from "../components/excellReader";

function Payments() {
  const {
    payments,
    globalSearch,
    setGlobalSearch,
    addPayment,
    updatePayment,
    importPayments,
  } = usePayGest();

  const { settings } = useSettings();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [bank, setBank] = useState("");
  const [feedback, setFeedback] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(settings.itemsPerPage);

  const [modalMode, setModalMode] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const effectiveSearch = (search || globalSearch).trim().toLowerCase();

  const filteredPayments = payments.filter((payment) => {
    const searchMatch =
      !effectiveSearch ||
      String(payment.reference || "").toLowerCase().includes(effectiveSearch) ||
      String(payment.payer || "").toLowerCase().includes(effectiveSearch) ||
      String(payment.beneficiary || "").toLowerCase().includes(effectiveSearch);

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
  }, [effectiveSearch, status, bank, itemsPerPage]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  function clearFilters() {
    setSearch("");
    setGlobalSearch("");
    setStatus("");
    setBank("");
  }

  function savePayment(payment) {
    if (modalMode === "edit") {
      updatePayment(payment);
      setFeedback("Pagamento atualizado.");
    } else {
      addPayment(payment);
      setCurrentPage(1);
      setFeedback("Pagamento registado e adicionado ao histórico do banco.");
    }
    setModalMode(null);
    setSelectedPayment(null);
  }

    function handleExcelImport(excelPayload) {
      const { importedCount, duplicatesCount, invalidCount } =
        importPayments(excelPayload);

      setCurrentPage(1);

      const parts = [
        `${importedCount} ${importedCount === 1 ? "pagamento importado" : "pagamentos importados"}`,
      ];

      if (duplicatesCount > 0) {
        parts.push(
          `${duplicatesCount} ${duplicatesCount === 1 ? "duplicado ignorado" : "duplicados ignorados"}`
        );
      }

      if (invalidCount > 0) {
        parts.push(
          `${invalidCount} ${invalidCount === 1 ? "linha inválida ignorada" : "linhas inválidas ignoradas"}`
        );
      }

      setFeedback(parts.join(" • "));
  }


  return (
    <section className="flex flex-col gap-6">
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
            onClick={() => {
              setSelectedPayment(null);
              setModalMode("create");
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Novo Pagamento
          </button>
        </div>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback("")}
            className="font-semibold text-emerald-900 hover:underline"
          >
            Fechar
          </button>
        </div>
      )}

      <SearchFilters
        search={search || globalSearch}
        setSearch={(val) => {
          setSearch(val);
          setGlobalSearch(val);
        }}
        status={status}
        setStatus={setStatus}
        bank={bank}
        setBank={setBank}
        onClear={clearFilters}
      />

      <PaymentsTable
        payments={currentPayments}
        onView={(p) => {
          setSelectedPayment(p);
          setDetailsOpen(true);
        }}
        onEdit={(p) => {
          setDetailsOpen(false);
          setSelectedPayment(p);
          setModalMode("edit");
        }}
      />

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
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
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
              onClick={() => setCurrentPage((p) => p - 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 disabled:opacity-40"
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
              onClick={() => setCurrentPage((p) => p + 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 disabled:opacity-40"
            >
              Seguinte
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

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

      {detailsOpen && (
        <PaymentDetailsModal
          payment={selectedPayment}
          onClose={() => setDetailsOpen(false)}
          onEdit={(p) => {
            setDetailsOpen(false);
            setSelectedPayment(p);
            setModalMode("edit");
          }}
        />
      )}
    </section>
  );
}

export default Payments;