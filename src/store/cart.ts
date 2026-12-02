import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getProductById } from '../data/catalog';
import type { CartItem } from '../types';

interface CartState {
  items: CartItem[];
  add: (id: number, quantity?: number) => void;
  decrease: (id: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  remove: (id: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (id, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((item) => item.id === id);
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.id === id ? { ...item, quantity: Math.min(99, item.quantity + quantity) } : item,
              ),
            };
          }
          return { items: [...state.items, { id, quantity }] };
        }),
      decrease: (id) =>
        set((state) => {
          const existing = state.items.find((item) => item.id === id);
          if (!existing) return state;
          if (existing.quantity <= 1) {
            return { items: state.items.filter((item) => item.id !== id) };
          }
          return {
            items: state.items.map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item)),
          };
        }),
      setQuantity: (id, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.id !== id)
              : state.items.map((item) => (item.id === id ? { ...item, quantity: Math.min(99, quantity) } : item)),
        })),
      remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'sprucemarket-cart' },
  ),
);

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    const product = getProductById(item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);
}

export const useCartCount = () => useCartStore((state) => cartCount(state.items));
export const useCartSubtotal = () => useCartStore((state) => cartSubtotal(state.items));
export const useCartQuantity = (id: number) =>
  useCartStore((state) => state.items.find((item) => item.id === id)?.quantity ?? 0);