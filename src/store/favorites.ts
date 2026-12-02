import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FavoritesState {
  ids: number[];
  toggle: (id: number) => void;
  clear: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({
          ids: state.ids.includes(id) ? state.ids.filter((favId) => favId !== id) : [...state.ids, id],
        })),
      clear: () => set({ ids: [] }),
    }),
    { name: 'sprucemarket-favorites' },
  ),
);

export const useIsFavorite = (id: number) => useFavoritesStore((state) => state.ids.includes(id));
export const useFavoritesCount = () => useFavoritesStore((state) => state.ids.length);