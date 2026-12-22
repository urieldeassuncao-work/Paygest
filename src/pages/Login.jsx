import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/pagamentos";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({ email, password, remember });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Não foi possível iniciar sessão.");
      setLoading(false);
    }
  }

  const fieldWrap =
    "flex h-12 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 text-slate-400 transition hover:border-slate-300 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10";
  const inputClass =
    "w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 outline-none";

  return (
    <AuthLayout>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Bem-vindo de volta
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        Inicie sessão para aceder ao painel de pagamentos.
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
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Email
          </label>
          <div className={fieldWrap}>
            <Mail className="h-4 w-4 shrink-0" />
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              autoFocus
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nome@empresa.ao"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-slate-700"
          >
            Palavra-passe
          </label>
          <div className={fieldWrap}>
            <Lock className="h-4 w-4 shrink-0" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={
                showPassword ? "Ocultar palavra-passe" : "Mostrar palavra-passe"
              }
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-[#0F766E]"
            />
            Manter sessão iniciada
          </label>

          <Link
                to="/recuperar-senha"
                className="text-xs font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
              >
                Esqueceu a palavra-passe?
              </Link>
        </div>

        <button
          type="submit"
          disabled={loading || !email || !password}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-linear-to-br from-[#0F766E] to-[#2563EB] text-sm font-semibold text-white shadow-sm shadow-teal-900/20 transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              A entrar...
            </>
          ) : (
            "Entrar"
          )}
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs text-slate-500">
        <strong className="font-semibold text-slate-700">Demonstração:</strong>{" "}
        <span className="font-mono">admin@empresa.ao</span> /{" "}
        <span className="font-mono">admin123</span>
      </div>
    </AuthLayout>
  );
}

export default Login;