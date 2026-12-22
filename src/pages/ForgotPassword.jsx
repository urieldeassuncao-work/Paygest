import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  ArrowLeft,
  AlertCircle,
  Loader2,
  MailCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

function ForgotPassword() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err.message || "Não foi possível enviar o pedido.");
    } finally {
      setLoading(false);
    }
  }

  const backLink = (
    <Link
      to="/login"
      className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-blue-700"
    >
      <ArrowLeft className="h-4 w-4" />
      Voltar ao login
    </Link>
  );

  if (sent) {
    return (
      <AuthLayout>
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
          <MailCheck className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Verifique o seu email
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Se existir uma conta associada a{" "}
          <strong className="font-semibold text-slate-700">{email}</strong>,
          enviámos as instruções para definir uma nova palavra-passe.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 text-xs font-semibold text-blue-600 hover:underline"
        >
          Usar outro email
        </button>
        <div>{backLink}</div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Recuperar palavra-passe
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        Indique o seu email e enviamos as instruções para criar uma nova
        palavra-passe.
      </p>

      {error && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="mt-px h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label
            htmlFor="forgot-email"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Email
          </label>
          <div className="flex h-12 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-slate-400 transition hover:border-slate-300 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10">
            <Mail className="h-4 w-4 shrink-0" />
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              autoFocus
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@empresa.ao"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !email}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-br from-[#0F766E] to-[#2563EB] text-sm font-semibold text-white shadow-sm shadow-teal-900/20 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              A enviar...
            </>
          ) : (
            "Enviar instruções"
          )}
        </button>
      </form>

      {backLink}
    </AuthLayout>
  );
}

export default ForgotPassword;