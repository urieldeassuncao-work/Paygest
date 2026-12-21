import { createContext, useContext, useEffect, useMemo, useState } from "react";
import paymentsData from "../data/payments";

const STORAGE_KEYS = {
  payments: "paygest_payments_v1",
  banks: "paygest_banks_v1",
};

const INITIAL_BANKS = [
  { id: 1, code: "BAI", name: "Banco Angolano de Investimentos" },
  { id: 2, code: "BFA", name: "Banco de Fomento Angola" },
  { id: 3, code: "BIC", name: "Banco BIC" },
  { id: 4, code: "BCI", name: "Banco de Comércio e Indústria" },
  { id: 5, code: "BCA", name: "Banco Comercial Angolano" },
  { id: 6, code: "BNA", name: "Banco Nacional de Angola" },
];

export function parsePaymentDate(raw) {
  if (!raw) return null;
  const str = String(raw).trim();

  // Formato DD/MM/YYYY ou DD/MM/YYYY HH:mm
  const brMatch = str.match(/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{2}):(\d{2}))?/);
  if (brMatch) {
    const [, day, month, year, hour = "00", minute = "00"] = brMatch;
    const dt = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  // Formato ISO YYYY-MM-DD
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    const dt = new Date(Number(year), Number(month) - 1, Number(day));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const fallback = new Date(str);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

export function filterPaymentsByPeriod(payments, period, startDate, endDate) {
  if (period === "all") return payments;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  return payments.filter((payment) => {
    const dt = parsePaymentDate(payment.date);
    if (!dt) return false;

    if (period === "7d") {
      const limit = new Date(startOfToday);
      limit.setDate(limit.getDate() - 7);
      return dt >= limit;
    }

    if (period === "30d") {
      const limit = new Date(startOfToday);
      limit.setDate(limit.getDate() - 30);
      return dt >= limit;
    }

    if (period === "month") {
      return dt.getFullYear() === now.getFullYear() && dt.getMonth() === now.getMonth();
    }

    if (period === "custom") {
      if (startDate) {
        const min = parsePaymentDate(startDate);
        if (min && dt < min) return false;
      }
      if (endDate) {
        const max = parsePaymentDate(endDate);
        if (max) {
          max.setHours(23, 59, 59, 999);
          if (dt > max) return false;
        }
      }
      return true;
    }

    return true;
  });
}

const PayGestContext = createContext(null);

export function PayGestProvider({ children }) {
  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.payments);
      return saved ? JSON.parse(saved) : paymentsData;
    } catch {
      return paymentsData;
    }
  });

  const [banks, setBanks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.banks);
      return saved ? JSON.parse(saved) : INITIAL_BANKS;
    } catch {
      return INITIAL_BANKS;
    }
  });

  const [globalSearch, setGlobalSearch] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.payments, JSON.stringify(payments));
    } catch {
      // ignora quota excedida em modo privado
    }
  }, [payments]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.banks, JSON.stringify(banks));
    } catch {
      // ignora quota excedida em modo privado
    }
  }, [banks]);

  function addPayment(payment) {
    setPayments((prev) => [payment, ...prev]);
  }

  function updatePayment(payment) {
    setPayments((prev) =>
      prev.map((item) => (item.id === payment.id ? payment : item))
    );
  }

  function buildPaymentFingerprint(payment) {
    const ref = String(payment.reference ?? "").trim().toLowerCase();
    const bank = String(payment.bank ?? "").trim().toUpperCase();
    const date = String(payment.date ?? "").trim().toLowerCase();
    const beneficiary = String(payment.beneficiary ?? "").trim().toLowerCase();
    const amount = Number(String(payment.amount ?? 0).replace(",", ".")) || 0;

    if (ref) {
        return `ref:${ref}|bank:${bank}|amount:${amount.toFixed(2)}`;
    }
    return `fallback:${bank}|${date}|${beneficiary}|amount:${amount.toFixed(2)}`;
    }

  function importPayments(rows) {
    const seen = new Set(payments.map(buildPaymentFingerprint));
    const newItems = [];
    let duplicatesCount = 0;

    for (const row of rows) {
        const candidate = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        reference: String(row.Referência ?? row.Referencia ?? row.reference ?? "").trim(),
        payer: String(row.Pagador ?? row.payer ?? "").trim(),
        beneficiary: String(row.Beneficiário ?? row.Beneficiario ?? row.beneficiary ?? "").trim(),
        amount: Number(String(row.Valor ?? row.amount ?? 0).replace(",", ".")) || 0,
        bank: String(row.Banco ?? row.bank ?? "").trim().toUpperCase(),
        channel: String(row.Canal ?? row.channel ?? "Transferência").trim(),
        date: String(row.Data ?? row.date ?? "").trim(),
        currency: String(row.Moeda ?? row.Modeda ?? row.currency ?? "AOA").trim() || "AOA",
        status: String(row.Estado ?? row.status ?? "Pendente").trim() || "Pendente",
        };

        const fp = buildPaymentFingerprint(candidate);
        if (seen.has(fp)) {
        duplicatesCount += 1;
        continue;
        }

        seen.add(fp);
        newItems.push(candidate);
    }

    if (newItems.length > 0) {
        setPayments((prev) => [...newItems, ...prev]);
    }

    return { importedCount: newItems.length, duplicatesCount };
  }


  function addBank({ code, name }) {
    const cleanCode = code.trim().toUpperCase();
    const cleanName = name.trim();
    if (!cleanCode || !cleanName) {
      return { ok: false, message: "Preencha a sigla e o nome do banco." };
    }
    if (banks.some((b) => b.code === cleanCode)) {
      return { ok: false, message: "Esse banco já está cadastrado." };
    }
    setBanks((prev) => [...prev, { id: Date.now(), code: cleanCode, name: cleanName }]);
    return { ok: true };
  }

  const value = useMemo(
    () => ({
      payments,
      banks,
      globalSearch,
      setGlobalSearch,
      addPayment,
      updatePayment,
      importPayments,
      addBank,
    }),
    [payments, banks, globalSearch]
  );

  return <PayGestContext.Provider value={value}>{children}</PayGestContext.Provider>;
}

export function usePayGest() {
  const ctx = useContext(PayGestContext);
  if (!ctx) {
    throw new Error("usePayGest deve ser usado dentro de PayGestProvider");
  }
  return ctx;
}
