export interface Spec {
  label: string;
  value: string;
}

export interface Review {
  author: string;
  rating: number;
  date: string;
  text: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  oldPrice: number | null;
  category: CategoryId;
  description: string;
  rating: number;
  reviews: number;
  badge: string | null;
  specs: Spec[];
  reviewsList?: Review[];
  featuredImage?: string;
}

export type CategoryId = 'electronics' | 'audio' | 'gaming' | 'smart-home' | 'accessories';

export interface CartItem {
  id: number;
  quantity: number;
}

export type DeliveryMethod = 'courier' | 'pickup';

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  number: string;
  createdAt: number;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryCost: number;
  total: number;
  promo: string | null;
  delivery: {
    method: DeliveryMethod;
    address: string | null;
  };
  customer: {
    name: string;
    phone: string;
  };
  comment: string | null;
}

export type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'rating' | 'discount';

export interface CatalogFilters {
  q: string;
  categories: CategoryId[];
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  sort: SortOption;
  page: number;
}