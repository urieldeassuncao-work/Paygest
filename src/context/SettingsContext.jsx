import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";

const STORAGE_KEY = "paygest.settings";

export const CURRENCIES = [
  { code: "AOA", name: "Kwanza angolano", symbol: "Kz" },
  { code: "USD", name: "Dólar americano", symbol: "$" },
  { code: "EUR", name: "Euro", symbol: "€" },
];

export const ROLES = ["Administrador", "Financeiro", "Consulta"];

export const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 50];

const DEFAULTS = {
  defaultCurrency: "AOA",
  itemsPerPage: 5,
  users: [
    {
      id: 1,
      name: "Administrador",
      email: "admin@empresa.ao",
      role: "Administrador",
      active: true,
    },
  ],
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULTS,
      ...parsed,
      users:
        Array.isArray(parsed.users) && parsed.users.length
          ? parsed.users
          : DEFAULTS.users,
    };
  } catch {
    return DEFAULTS;
  }
}

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* armazenamento indisponível: mantém só em memória */
    }
  }, [settings]);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const addUser = useCallback((user) => {
    setSettings((prev) => ({
      ...prev,
      users: [...prev.users, { ...user, id: Date.now(), active: true }],
    }));
  }, []);

  const updateUser = useCallback((id, patch) => {
    setSettings((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    }));
  }, []);

  const removeUser = useCallback((id) => {
    setSettings((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== id),
    }));
  }, []);

  const value = useMemo(
    () => ({ settings, updateSettings, addUser, updateUser, removeUser }),
    [settings, updateSettings, addUser, updateUser, removeUser]
  );

  return (
    <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings deve ser usado dentro de <SettingsProvider>");
  return ctx;
}