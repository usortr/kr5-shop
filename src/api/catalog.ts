import { PRODUCTS, getProductById } from '../data/catalog';
import type { Product } from '../types';

function delay(): Promise<void> {
  const ms = 250 + Math.random() * 350;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchProducts(): Promise<Product[]> {
  await delay();
  return PRODUCTS;
}

export async function fetchProductById(id: number): Promise<Product | null> {
  await delay();
  return getProductById(id) ?? null;
}