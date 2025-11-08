/**
 * UI Store - Zustand
 * Manages UI state (modals, loading, etc.)
 */
import { create } from "zustand";

interface UIState {
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  isSearchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  isMenuModalOpen: boolean;
  setMenuModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (message: string) => void;
  hideToast: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),
  isSearchModalOpen: false,
  setSearchModalOpen: (open) => set({ isSearchModalOpen: open }),
  isMenuModalOpen: false,
  setMenuModalOpen: (open) => set({ isMenuModalOpen: open }),
  toastMessage: null,
  showToast: (message) => set({ toastMessage: message }),
  hideToast: () => set({ toastMessage: null }),
}));

