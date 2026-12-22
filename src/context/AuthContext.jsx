import { createContext, useContext, useState, useCallback, useMemo } from "react";

const STORAGE_KEY = "paygest.auth";

/*
  AUTENTICAÇÃO SIMULADA (apenas para desenvolvimento).
  Substituir a função `login` por uma chamada à tua API quando houver backend.
  Credenciais de demonstração:
    email: admin@empresa.ao
    senha: admin123
*/
const PASSWORD_KEY = "paygest.password";

const DEMO_USER = {
  email: "admin@empresa.ao",
  password: "admin123",
  name: "Administrador",
};

// Palavra-passe atual: a alterada pelo utilizador (simulado) ou a de demonstração
function getCurrentPassword() {
  try {
    return localStorage.getItem(PASSWORD_KEY) || DEMO_USER.password;
  } catch {
    return DEMO_USER.password;
  }
}

function readStoredUser() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const login = useCallback(async ({ email, password, remember }) => {
    // Simula latência de rede
    await new Promise((resolve) => setTimeout(resolve, 700));

    const isValid =
      email.trim().toLowerCase() === DEMO_USER.email &&
      password === getCurrentPassword();

    if (!isValid) {
      throw new Error("Email ou palavra-passe incorretos.");
    }

    const session = { email: DEMO_USER.email, name: DEMO_USER.name };

    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
      (remember ? localStorage : sessionStorage).setItem(
        STORAGE_KEY,
        JSON.stringify(session)
      );
    } catch {
      /* armazenamento indisponível: a sessão vive só em memória */
    }

    setUser(session);
    return session;
  }, []);

  // Simulado: trocar por chamada à API (ex.: POST /auth/forgot-password).
  // Por segurança, a resposta não revela se o email existe.
  const requestPasswordReset = useCallback(async (email) => {
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      throw new Error("Introduza um email válido.");
    }
    return true;
  }, []);

  // Simulado: trocar por chamada à API (ex.: POST /auth/change-password)
  const changePassword = useCallback(async ({ current, next }) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    if (current !== getCurrentPassword()) {
      throw new Error("A palavra-passe atual está incorreta.");
    }
    try {
      localStorage.setItem(PASSWORD_KEY, next);
    } catch {
      throw new Error("Não foi possível guardar a nova palavra-passe.");
    }
    return true;
  }, []);

  const updateProfile = useCallback(({ name }) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, name };
      try {
        const store = localStorage.getItem(STORAGE_KEY)
          ? localStorage
          : sessionStorage;
        store.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignorar */
      }
      return next;
    });
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignorar */
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      logout,
      requestPasswordReset,
      changePassword,
      updateProfile,
    }),
    [user, login, logout, requestPasswordReset, changePassword, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de <AuthProvider>");
  return ctx;
}