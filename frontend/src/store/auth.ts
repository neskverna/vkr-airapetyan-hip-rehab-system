import { create } from "zustand";
import { persist } from "zustand/middleware";

// Токен сессии хранится в localStorage, чтобы не входить заново после перезагрузки
interface AuthState {
  token: string | null;
  setToken: (token: string) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      setToken: (token) => set({ token }),
      logout: () => set({ token: null }),
    }),
    { name: "moj-shag-auth" },
  ),
);
