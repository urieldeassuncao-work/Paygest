import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  Outlet,
  Link,
  useLocation,
} from "react-router-dom";
import { Construction } from "lucide-react";

import { PayGestProvider } from "./context/PayGestContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SettingsProvider } from "./context/SettingsContext";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Payments from "./pages/Payments";
import Banks from "./pages/Banks";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import People from "./pages/People";
import SettingsPage from "./pages/Settings";

function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

function AppLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header onOpenMenu={() => setMobileMenuOpen(true)} />

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function ComingSoon({ title, description }) {
  return (
    <section className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-8 text-center shadow-sm">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-blue-600">
        <Construction className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-xl font-bold text-slate-900">{title}</h1>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
      <Link
        to="/pagamentos"
        className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        Voltar a Pagamentos
      </Link>
    </section>
  );
}

function App() {
  return (
    <AuthProvider>
    <SettingsProvider>
    <PayGestProvider>
      <BrowserRouter>
        <Routes>
          <Route path="login" element={<Login />} />
          <Route path="recuperar-senha" element={<ForgotPassword />} />
          <Route
            element={
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            }
          >
            <Route index element={<Navigate to="/pagamentos" replace />} />
            <Route path="pagamentos" element={<Payments />} />
            <Route path="bancos" element={<Banks />} />
            <Route path="relatorios" element={<Reports />} />
            <Route path="pessoas" element={<People />} />
            <Route
              path="reconciliacao"
              element={
                <ComingSoon
                  title="Reconciliação"
                  description="Conferência automática de extratos com pagamentos registados."
                />
              }
            />
            <Route path="configuracoes" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/pagamentos" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </PayGestProvider>
    </SettingsProvider>
    </AuthProvider>
  );
}

export default App;