import type { Product, Review } from '../types';

export function mergeReviews(product: Product, userReviews: Review[]): Review[] {
  const base = product.reviewsList ?? [];
  return [...userReviews, ...base];
}

export function getRating(product: Product, userReviews: Review[] = []): { average: number; count: number } {
  const list = mergeReviews(product, userReviews);
  if (list.length > 0) {
    const sum = list.reduce((acc, review) => acc + review.rating, 0);
    return { average: Math.round((sum / list.length) * 10) / 10, count: list.length };
  }
  return { average: product.rating, count: product.reviews };
}

// Распределение оценок 5→1. По реальным отзывам, а при их отсутствии —
// сглаженная оценка на основе среднего рейтинга товара.
export function getRatingDistribution(product: Product, userReviews: Review[] = []): number[] {
  const list = mergeReviews(product, userReviews);
  if (list.length > 0) {
    const counts = [0, 0, 0, 0, 0];
    for (const review of list) {
      const star = Math.min(5, Math.max(1, Math.round(review.rating)));
      counts[5 - star] += 1;
    }
    return counts;
  }
  const total = product.reviews;
  if (total === 0) return [0, 0, 0, 0, 0];
  const weights = [5, 4, 3, 2, 1].map((star) => Math.exp(-((star - product.rating) ** 2) / 0.9));
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const counts = weights.map((w) => Math.round((w / weightSum) * total));
  const diff = total - counts.reduce((a, b) => a + b, 0);
  counts[0] += diff;
  return counts;
}