/**
 * Cart Store - Zustand
 * Replaces Angular BagsService with RxJS
 */
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { CartItem } from "@/types";

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          // Find item by id, size, and variant combination
          const existingItem = state.items.find(
            (i) => i.id === item.id && i.size === item.size && i.variant === item.variant
          );
          if (existingItem) {
            // Update quantity if within stock limit
            const newQuantity = Math.min(existingItem.num + item.num, existingItem.stockQty);
            return {
              items: state.items.map((i) =>
                i.id === item.id && i.size === item.size && i.variant === item.variant
                  ? { ...i, num: newQuantity }
                  : i
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item._id !== id),
        })),
      updateQuantity: (id, quantity) =>
        set((state) => {
          const item = state.items.find((i) => i._id === id);
          if (!item) return state;
          // Ensure quantity is within stock limit
          const newQuantity = Math.min(Math.max(quantity, 1), item.stockQty);
          return {
            items: state.items.map((i) =>
              i._id === id ? { ...i, num: newQuantity } : i
            ),
          };
        }),
      clearCart: () => set({ items: [] }),
      getTotalItems: () =>
        get().items.reduce((total, item) => total + item.num, 0),
      getTotalPrice: () =>
        get().items.reduce((total, item) => total + item.price * item.num, 0),
    }),
    {
      name: "cart-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

