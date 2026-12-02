import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Order } from '../types';

interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
    }),
    { name: 'sprucemarket-orders' },
  ),
);

let orderSequence = 0;

export function generateOrderNumber(): string {
  orderSequence += 1;
  const base = 1000 + ((Date.now() / 1000) | 0) % 9000;
  return `SM-${base}${orderSequence}`;
}

export type OrderStatus = 'created' | 'assembling' | 'shipping';

export function orderStatus(order: Order): OrderStatus {
  const minutes = (Date.now() - order.createdAt) / 60000;
  if (minutes < 2) return 'created';
  if (minutes < 10) return 'assembling';
  return 'shipping';
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  created: 'Оформлен',
  assembling: 'Собирается',
  shipping: 'Передан в доставку',
};