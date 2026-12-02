import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface RecentState {
  ids: number[];
  push: (id: number) => void;
}

export const useRecentStore = create<RecentState>()(
  persist(
    (set) => ({
      ids: [],
      push: (id) =>
        set((state) => ({
          ids: [id, ...state.ids.filter((recentId) => recentId !== id)].slice(0, 12),
        })),
    }),
    { name: 'sprucemarket-recent' },
  ),
);