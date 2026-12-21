function StatusBadge({ status }) {
  const styles = {
    Confirmado: {
      badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
      dot: "bg-emerald-500",
    },
    Conciliado: {
      badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20",
      dot: "bg-emerald-500",
    },
    Pendente: {
      badge: "bg-blue-50 text-blue-700 ring-1 ring-blue-600/20",
      dot: "bg-blue-500",
    },
    "Em Validação": {
      badge: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20",
      dot: "bg-indigo-500",
    },
    "Em Investigação": {
      badge: "bg-amber-50 text-amber-800 ring-1 ring-amber-600/20",
      dot: "bg-amber-500",
    },
    Rejeitado: {
      badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20",
      dot: "bg-rose-500",
    },
  };

  const current = styles[status] || {
    badge: "bg-slate-100 text-slate-700 ring-1 ring-slate-500/20",
    dot: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${current.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      {status}
    </span>
  );
}

export default StatusBadge;
