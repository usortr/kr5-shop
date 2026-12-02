import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Review } from '../types';

interface ReviewsState {
  byProduct: Record<number, Review[]>;
  addReview: (productId: number, review: Review) => void;
}

export const useReviewsStore = create<ReviewsState>()(
  persist(
    (set) => ({
      byProduct: {},
      addReview: (productId, review) =>
        set((state) => ({
          byProduct: {
            ...state.byProduct,
            [productId]: [review, ...(state.byProduct[productId] ?? [])],
          },
        })),
    }),
    { name: 'sprucemarket-reviews' },
  ),
);

export const useUserReviews = (productId: number): Review[] =>
  useReviewsStore((state) => state.byProduct[productId] ?? EMPTY_REVIEWS);

const EMPTY_REVIEWS: Review[] = [];