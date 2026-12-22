import { useEffect, useState } from "react";
import {
  User,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Database,
  Check,
  Minus,
  Trash2,
  Plus,
  Download,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  useSettings,
  CURRENCIES,
  ROLES,
  ITEMS_PER_PAGE_OPTIONS,
} from "../context/SettingsContext";
import { usePayGest } from "../context/PayGestContext";

const TABS = [
  { id: "profile", label: "Perfil", icon: User },
  { id: "security", label: "Segurança", icon: ShieldCheck },
  { id: "preferences", label: "Preferências", icon: SlidersHorizontal },
  { id: "users", label: "Utilizadores", icon: Users },
  { id: "data", label: "Dados", icon: Database },
];

const inputClass =
  "h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition hover:border-slate-300 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60";
const labelClass = "mb-1.5 block text-xs font-semibold text-slate-700";
const primaryBtn =
  "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

function Card({ title, description, children }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      {description && (
        <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      )}
      <div className="mt-5">{children}</div>
    </div>
  );
}

/* ---------------------------------- Perfil --------------------------------- */
function ProfileSection({ notify }) {
  const { user, updateProfile } = useAuth();
  const { settings, updateUser } = useSettings();
  const [name, setName] = useState(user?.name || "");

  function handleSubmit(e) {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) return;

    updateProfile({ name: clean });
    const me = settings.users.find((u) => u.email === user?.email);
    if (me) updateUser(me.id, { name: clean });
    notify("Perfil atualizado.");
  }

  return (
    <Card title="Perfil" description="Os seus dados de identificação na plataforma.">
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        <div>
          <label htmlFor="profile-name" className={labelClass}>Nome</label>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor="profile-email" className={labelClass}>Email</label>
          <input
            id="profile-email"
            value={user?.email || ""}
            className={inputClass}
            disabled
          />
          <p className="mt-1.5 text-[11px] text-slate-400">
            O email é o identificador da conta e não pode ser alterado aqui.
          </p>
        </div>
        <button
          type="submit"
          disabled={!name.trim() || name.trim() === user?.name}
          className={primaryBtn}
        >
          Guardar alterações
        </button>
      </form>
    </Card>
  );
}

/* -------------------------------- Segurança -------------------------------- */
function SecuritySection({ notify }) {
  const { changePassword } = useAuth();
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const rules = [
    { ok: form.next.length >= 8, text: "Pelo menos 8 caracteres" },
    { ok: /[A-Za-z]/.test(form.next) && /\d/.test(form.next), text: "Letras e números" },
    { ok: form.next !== "" && form.next === form.confirm, text: "As duas palavras-passe coincidem" },
  ];
  const valid = rules.every((r) => r.ok) && form.current !== "";

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid) return;
    setError("");
    setLoading(true);

    try {
      await changePassword({ current: form.current, next: form.next });
      setForm({ current: "", next: "", confirm: "" });
      notify("Palavra-passe alterada com sucesso.");
    } catch (err) {
      setError(err.message || "Não foi possível alterar a palavra-passe.");
    } finally {
      setLoading(false);
    }
  }

  const type = show ? "text" : "password";

  return (
    <Card title="Alterar palavra-passe" description="Use uma palavra-passe única e difícil de adivinhar.">
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
        {error && (
          <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            <AlertCircle className="mt-px h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label htmlFor="pw-current" className={labelClass}>Palavra-passe atual</label>
          <input id="pw-current" name="current" type={type} autoComplete="current-password" value={form.current} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label htmlFor="pw-next" className={labelClass}>Nova palavra-passe</label>
          <input id="pw-next" name="next" type={type} autoComplete="new-password" value={form.next} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label htmlFor="pw-confirm" className={labelClass}>Confirmar nova palavra-passe</label>
          <input id="pw-confirm" name="confirm" type={type} autoComplete="new-password" value={form.confirm} onChange={handleChange} className={inputClass} />
        </div>

        <ul className="space-y-1.5">
          {rules.map((r) => (
            <li key={r.text} className={`flex items-center gap-2 text-xs ${r.ok ? "text-emerald-700" : "text-slate-400"}`}>
              {r.ok ? <Check className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
              {r.text}
            </li>
          ))}
        </ul>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={!valid || loading} className={primaryBtn}>
            {loading ? (<><Loader2 className="h-4 w-4 animate-spin" />A guardar...</>) : "Alterar palavra-passe"}
          </button>
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            {show ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      </form>
    </Card>
  );
}

/* ------------------------------- Preferências ------------------------------ */
function PreferencesSection({ notify }) {
  const { settings, updateSettings } = useSettings();

  return (
    <div className="flex flex-col gap-6">
      <Card
        title="Moeda padrão"
        description="Usada ao registar novos pagamentos. Pagamentos existentes mantêm a sua moeda."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {CURRENCIES.map((c) => {
            const active = settings.defaultCurrency === c.code;
            return (
              <button
                key={c.code}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  updateSettings({ defaultCurrency: c.code });
                  notify(`Moeda padrão definida para ${c.code}.`);
                }}
                className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                  active
                    ? "border-blue-500 bg-blue-50/60 ring-4 ring-blue-500/10"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <span>
                  <strong className="block text-sm font-semibold text-slate-900">{c.code}</strong>
                  <small className="text-xs text-slate-500">{c.name}</small>
                </span>
                {active && <Check className="h-4 w-4 text-blue-600" />}
              </button>
            );
          })}
        </div>
      </Card>

      <Card title="Listagens" description="Quantidade de pagamentos por página ao abrir a lista.">
        <div className="max-w-xs">
          <label htmlFor="pref-items" className={labelClass}>Itens por página</label>
          <select
            id="pref-items"
            value={settings.itemsPerPage}
            onChange={(e) => {
              updateSettings({ itemsPerPage: Number(e.target.value) });
              notify("Preferência guardada.");
            }}
            className={inputClass}
          >
            {ITEMS_PER_PAGE_OPTIONS.map((n) => (
              <option key={n} value={n}>{n} por página</option>
            ))}
          </select>
        </div>
      </Card>
    </div>
  );
}

/* ------------------------------- Utilizadores ------------------------------ */
const PERMISSIONS = [
  { label: "Ver pagamentos, pessoas e bancos", Administrador: true, Financeiro: true, Consulta: true },
  { label: "Registar e editar pagamentos", Administrador: true, Financeiro: true, Consulta: false },
  { label: "Importar ficheiros Excel", Administrador: true, Financeiro: true, Consulta: false },
  { label: "Relatórios e exportação", Administrador: true, Financeiro: true, Consulta: true },
  { label: "Gerir utilizadores e configurações", Administrador: true, Financeiro: false, Consulta: false },
];

function UsersSection({ notify }) {
  const { user: me } = useAuth();
  const { settings, addUser, updateUser, removeUser } = useSettings();
  const [form, setForm] = useState({ name: "", email: "", role: "Financeiro" });
  const [error, setError] = useState("");

  function handleInvite(e) {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Introduza um email válido.");
    if (settings.users.some((u) => u.email.toLowerCase() === email)) {
      return setError("Já existe um utilizador com este email.");
    }

    addUser({ name, email, role: form.role });
    setForm({ name: "", email: "", role: "Financeiro" });
    setError("");
    notify("Utilizador adicionado.");
  }

  return (
    <div className="flex flex-col gap-6">
      <Card title="Utilizadores" description="Quem tem acesso ao PayGest e com que perfil.">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Utilizador</th>
                <th className="px-4 py-3">Perfil</th>
                <th className="px-4 py-3">Ativo</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {settings.users.map((u) => {
                const isMe = u.email === me?.email;
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {u.name}
                        {isMe && <span className="ml-2 rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">Você</span>}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={isMe}
                        onChange={(e) => updateUser(u.id, { role: e.target.value })}
                        aria-label={`Perfil de ${u.name}`}
                        className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-blue-500 disabled:opacity-60"
                      >
                        {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={u.active}
                        aria-label={`Ativar ${u.name}`}
                        disabled={isMe}
                        onClick={() => updateUser(u.id, { active: !u.active })}
                        className={`relative h-6 w-11 rounded-full transition disabled:opacity-60 ${u.active ? "bg-blue-600" : "bg-slate-300"}`}
                      >
                        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${u.active ? "left-[22px]" : "left-0.5"}`} />
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={isMe}
                        onClick={() => {
                          removeUser(u.id);
                          notify("Utilizador removido.");
                        }}
                        aria-label={`Remover ${u.name}`}
                        className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 ml-auto"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleInvite} className="mt-5 grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label htmlFor="inv-name" className={labelClass}>Nome</label>
            <input id="inv-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} required placeholder="Nome completo" />
          </div>
          <div className="lg:col-span-4">
            <label htmlFor="inv-email" className={labelClass}>Email</label>
            <input id="inv-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} required placeholder="nome@empresa.ao" />
          </div>
          <div className="lg:col-span-2">
            <label htmlFor="inv-role" className={labelClass}>Perfil</label>
            <select id="inv-role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={inputClass}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="lg:col-span-2">
            <button type="submit" className={`${primaryBtn} h-11 w-full`}>
              <Plus className="h-4 w-4" />
              Adicionar
            </button>
          </div>
        </form>
        {error && <p role="alert" className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
      </Card>

      <Card title="Permissões por perfil" description="Resumo do que cada perfil pode fazer.">
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[520px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Permissão</th>
                {ROLES.map((r) => <th key={r} className="px-4 py-3 text-center">{r}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {PERMISSIONS.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-3 text-xs font-medium">{row.label}</td>
                  {ROLES.map((r) => (
                    <td key={r} className="px-4 py-3 text-center">
                      {row[r]
                        ? <Check className="mx-auto h-4 w-4 text-emerald-600" aria-label="Permitido" />
                        : <Minus className="mx-auto h-4 w-4 text-slate-300" aria-label="Não permitido" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[11px] text-slate-400">
          Nota: por agora os perfis são informativos. A aplicação das permissões depende da integração com um backend.
        </p>
      </Card>
    </div>
  );
}

/* ----------------------------------- Dados --------------------------------- */
function DataSection({ notify }) {
  const { payments, banks } = usePayGest();
  const { settings } = useSettings();

  function handleBackup() {
    const backup = {
      exportedAt: new Date().toISOString(),
      app: "PayGest",
      payments,
      banks,
      settings,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paygest-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify("Cópia de segurança exportada.");
  }

  return (
    <Card title="Cópia de segurança" description="Exporte todos os dados da aplicação num ficheiro JSON.">
      <div className="grid max-w-lg grid-cols-3 gap-3">
        {[
          { label: "Pagamentos", value: payments.length },
          { label: "Bancos", value: banks.length },
          { label: "Utilizadores", value: settings.users.length },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
            <small className="block text-[11px] font-medium text-slate-400">{item.label}</small>
            <strong className="mt-1 block text-lg font-bold text-slate-900 tabular-nums">{item.value}</strong>
          </div>
        ))}
      </div>
      <button type="button" onClick={handleBackup} className={`${primaryBtn} mt-5`}>
        <Download className="h-4 w-4" />
        Exportar cópia (.json)
      </button>
    </Card>
  );
}

/* ----------------------------------- Página -------------------------------- */
function SettingsPage() {
  const [tab, setTab] = useState("profile");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!feedback) return undefined;
    const id = setTimeout(() => setFeedback(""), 3500);
    return () => clearTimeout(id);
  }, [feedback]);

  const sections = {
    profile: <ProfileSection notify={setFeedback} />,
    security: <SecuritySection notify={setFeedback} />,
    preferences: <PreferencesSection notify={setFeedback} />,
    users: <UsersSection notify={setFeedback} />,
    data: <DataSection notify={setFeedback} />,
  };

  return (
    <section className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Configurações
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Perfil, segurança, preferências do sistema e acessos.
        </p>
      </div>

      {feedback && (
        <div role="status" className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback("")} className="font-semibold text-emerald-900 hover:underline">
            Fechar
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Secções de configurações" className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm lg:flex-col lg:self-start">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              aria-current={tab === id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                tab === id
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="min-w-0">{sections[tab]}</div>
      </div>
    </section>
  );
}

export default SettingsPage;