import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Users,
  ArrowUpRight,
  ArrowDownLeft,
  X,
  Inbox,
  RefreshCw,
} from "lucide-react";
import { usePayGest } from "../context/PayGestContext";
import StatusBadge from "../components/StatusBadge";

const PAGE_SIZE = 20;

const ROLE_FILTERS = [
  { value: "all", label: "Todos" },
  { value: "payer", label: "Pagadores" },
  { value: "beneficiary", label: "Beneficiários" },
];

/** Converte "16/11/2026 14:30" (ou ISO) em timestamp para ordenar. */
function parseDate(value) {
  const str = String(value || "");
  const m = str.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);
  if (m) {
    return new Date(
      Number(m[3]),
      Number(m[2]) - 1,
      Number(m[1]),
      Number(m[4] || 0),
      Number(m[5] || 0)
    ).getTime();
  }
  const t = Date.parse(str);
  return Number.isNaN(t) ? 0 : t;
}

function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

const formatMoney = (amount, currency = "AOA") =>
  new Intl.NumberFormat("pt-AO", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

function RoleBadges({ person }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {person.asPayer > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-600/20">
          <ArrowUpRight className="h-3 w-3" />
          Pagador
        </span>
      )}
      {person.asBeneficiary > 0 && (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-600/20">
          <ArrowDownLeft className="h-3 w-3" />
          Beneficiário
        </span>
      )}
    </div>
  );
}

function PersonDetails({ person, onClose, onSeePayments }) {
  const sorted = [...person.payments].sort(
    (a, b) => parseDate(b.date) - parseDate(a.date)
  );

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-linear-to-br from-[#0F766E] to-[#2563EB] text-sm font-bold text-white">
              {initials(person.name)}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-slate-900">
                {person.name}
              </h2>
              <div className="mt-1">
                <RoleBadges person={person} />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="my-5 grid grid-cols-3 gap-3">
          {[
            { label: "Pagamentos", value: person.payments.length },
            { label: "Volume", value: formatMoney(person.volume) },
            { label: "Pendentes", value: person.pending },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5"
            >
              <small className="block text-[11px] font-medium text-slate-400">
                {item.label}
              </small>
              <strong className="mt-1 block truncate text-sm font-bold text-slate-900 tabular-nums">
                {item.value}
              </strong>
            </div>
          ))}
        </div>

        <h3 className="mb-2.5 border-b border-slate-100 pb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Histórico de pagamentos
        </h3>

        <ul className="-mr-2 flex-1 space-y-2 overflow-y-auto pr-2">
          {sorted.map((p) => {
            const isPayer =
              String(p.payer || "").trim().toLowerCase() === person.key;
            const counterparty = isPayer ? p.beneficiary : p.payer;

            return (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-slate-900">
                    {p.reference}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-500">
                    {isPayer ? "Para" : "De"} {counterparty || "—"} • {p.date}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-900 tabular-nums">
                    {formatMoney(Number(p.amount || 0), p.currency || "AOA")}
                  </span>
                  <StatusBadge status={p.status} />
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-5 flex flex-col-reverse gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl bg-slate-100 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={onSeePayments}
            className="h-10 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98]"
          >
            Ver em Pagamentos
          </button>
        </div>
      </div>
    </div>
  );
}

function People() {
  const { payments, setGlobalSearch } = usePayGest();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selectedKey, setSelectedKey] = useState(null);

  // Pessoas derivadas dos pagamentos (pagadores e beneficiários únicos)
  const people = useMemo(() => {
    const map = new Map();

    function register(rawName, asRole, payment) {
      const name = String(rawName || "").trim();
      if (!name) return;
      const key = name.toLowerCase();

      if (!map.has(key)) {
        map.set(key, {
          key,
          name,
          asPayer: 0,
          asBeneficiary: 0,
          volume: 0,
          pending: 0,
          lastDate: 0,
          lastDateLabel: "—",
          payments: [],
        });
      }

      const person = map.get(key);
      if (asRole === "payer") person.asPayer += 1;
      else person.asBeneficiary += 1;

      // Evita contar duas vezes quando a mesma pessoa é pagador e beneficiário
      if (!person.payments.includes(payment)) {
        person.payments.push(payment);
        person.volume += Number(payment.amount || 0);
        if (payment.status === "Pendente" || payment.status === "Em Validação") {
          person.pending += 1;
        }
        const time = parseDate(payment.date);
        if (time >= person.lastDate) {
          person.lastDate = time;
          person.lastDateLabel = payment.date || "—";
        }
      }
    }

    payments.forEach((p) => {
      register(p.payer, "payer", p);
      register(p.beneficiary, "beneficiary", p);
    });

    return [...map.values()].sort((a, b) => b.volume - a.volume);
  }, [payments]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return people.filter((person) => {
      const roleMatch =
        role === "all" ||
        (role === "payer" && person.asPayer > 0) ||
        (role === "beneficiary" && person.asBeneficiary > 0);
      return roleMatch && (!term || person.key.includes(term));
    });
  }, [people, search, role]);

  const selected = people.find((person) => person.key === selectedKey) || null;
  const shown = filtered.slice(0, visible);

  const stats = [
    { label: "Total de pessoas", value: people.length, icon: Users, tone: "bg-blue-50 text-blue-600" },
    { label: "Pagadores", value: people.filter((p) => p.asPayer > 0).length, icon: ArrowUpRight, tone: "bg-indigo-50 text-indigo-600" },
    { label: "Beneficiários", value: people.filter((p) => p.asBeneficiary > 0).length, icon: ArrowDownLeft, tone: "bg-emerald-50 text-emerald-600" },
  ];

  function seePayments(person) {
    setGlobalSearch(person.name);
    setSelectedKey(null);
    navigate("/pagamentos");
  }

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Pessoas
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pagadores e beneficiários identificados nos pagamentos registados.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </span>
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-xl font-bold text-slate-900 tabular-nums">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex h-11 flex-1 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 text-slate-500 transition focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisible(PAGE_SIZE);
            }}
            placeholder="Pesquisar por nome..."
            aria-label="Pesquisar pessoas"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
          />
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
          {ROLE_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setRole(f.value);
                setVisible(PAGE_SIZE);
              }}
              className={`h-9 rounded-lg px-3.5 text-xs font-semibold transition ${
                role === f.value
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setRole("all");
            setVisible(PAGE_SIZE);
          }}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <RefreshCw className="h-4 w-4 text-slate-500" />
          Limpar
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5">Nome</th>
                <th className="px-4 py-3.5">Perfil</th>
                <th className="px-4 py-3.5 text-right">Pagamentos</th>
                <th className="px-4 py-3.5 text-right">Volume</th>
                <th className="px-4 py-3.5 text-right">Pendentes</th>
                <th className="px-4 py-3.5">Último pagamento</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {shown.map((person) => (
                <tr
                  key={person.key}
                  tabIndex={0}
                  onClick={() => setSelectedKey(person.key)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setSelectedKey(person.key);
                  }}
                  className="cursor-pointer transition-colors hover:bg-blue-50/40 focus:bg-blue-50/40 focus:outline-none"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700">
                        {initials(person.name)}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {person.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <RoleBadges person={person} />
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {person.payments.length}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                    {formatMoney(person.volume)}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums">
                    {person.pending > 0 ? (
                      <span className="rounded-md bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700">
                        {person.pending}
                      </span>
                    ) : (
                      <span className="text-slate-400">0</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 tabular-nums">
                    {person.lastDateLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
              <Inbox className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-700">
              Nenhuma pessoa encontrada
            </p>
            <p className="text-xs text-slate-500">
              As pessoas aparecem automaticamente quando registas ou importas
              pagamentos.
            </p>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3.5 sm:flex-row">
            <p className="text-xs text-slate-500">
              A mostrar{" "}
              <span className="font-semibold text-slate-700">{shown.length}</span>{" "}
              de{" "}
              <span className="font-semibold text-slate-700">{filtered.length}</span>{" "}
              pessoas
            </p>
            {visible < filtered.length && (
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Mostrar mais
              </button>
            )}
          </div>
        )}
      </div>

      {selected && (
        <PersonDetails
          person={selected}
          onClose={() => setSelectedKey(null)}
          onSeePayments={() => seePayments(selected)}
        />
      )}
    </section>
  );
}

export default People;