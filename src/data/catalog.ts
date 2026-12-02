import raw from './products.json';
import type { CategoryId, Product } from '../types';

export const PRODUCTS = raw.products as Product[];

export const CATEGORY_LABELS = raw.categories as Record<CategoryId, string>;

export const CATEGORY_IDS = Object.keys(CATEGORY_LABELS) as CategoryId[];

export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}

export function categoryCount(category: CategoryId): number {
  return PRODUCTS.filter((product) => product.category === category).length;
}

export function searchProducts(query: string, limit = 6): Product[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const terms = q.split(/\s+/);
  const scored: { product: Product; score: number }[] = [];
  for (const product of PRODUCTS) {
    const name = product.name.toLowerCase();
    const category = CATEGORY_LABELS[product.category].toLowerCase();
    const description = product.description.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (name.includes(term)) score += name.startsWith(term) ? 6 : 4;
      else if (category.includes(term)) score += 2;
      else if (description.includes(term)) score += 1;
      else score -= 10;
    }
    if (score > 0) scored.push({ product, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || b.product.reviews - a.product.reviews)
    .slice(0, limit)
    .map((entry) => entry.product);
}

export function productImageBase(product: Product): string {
  return `images/products/${product.category}`;
}

export function productImages(product: Product): string[] {
  const base = productImageBase(product);
  const images = product.featuredImage ? [product.featuredImage] : [];
  images.push(`${base}-960.webp`);
  return images;
}