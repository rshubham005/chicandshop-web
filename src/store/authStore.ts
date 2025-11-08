/**
 * Auth Store - Zustand
 * Replaces Angular AuthService with RxJS
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MyUser } from "@/types";

interface AuthState {
  user: MyUser | null;
  isAuthenticated: boolean;
  setUser: (user: MyUser | null) => void;
  logout: () => void;
  login: (user: MyUser) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      login: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      clearUser: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

