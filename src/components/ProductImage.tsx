import type { Product } from '../types';
import { productImageBase } from '../data/catalog';

export function asset(path: string): string {
  return `${import.meta.env.BASE_URL}${path}`;
}

interface ProductImageProps {
  product: Product;
  className?: string;
  sizes?: string;
  eager?: boolean;
  width?: number;
  height?: number;
}

const CARD_SIZES =
  '(max-width: 639px) calc(100vw - 32px), (max-width: 1023px) calc((100vw - 48px) / 2), (max-width: 1279px) calc((100vw - 368px) / 3), 280px';

export function ProductImage({ product, className, sizes = CARD_SIZES, eager = false, width = 640, height = 480 }: ProductImageProps) {
  if (product.featuredImage) {
    return (
      <img
        className={className}
        src={asset(product.featuredImage)}
        alt={product.name}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
      />
    );
  }
  const base = asset(productImageBase(product));
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={`${base}-480.webp 480w, ${base}-640.webp 640w, ${base}-960.webp 960w`}
        sizes={sizes}
      />
      <img
        className={className}
        src={`${base}-640.jpg`}
        srcSet={`${base}-480.jpg 480w, ${base}-640.jpg 640w, ${base}-960.jpg 960w`}
        sizes={sizes}
        alt={product.name}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
      />
    </picture>
  );
}