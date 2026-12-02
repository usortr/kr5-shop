import { useState } from 'react';
import type { Product } from '../types';
import { productImageBase } from '../data/catalog';
import { asset } from './ProductImage';
import { Badge } from './Badge';

interface ProductGalleryProps {
  product: Product;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const base = asset(productImageBase(product));
  const views = product.featuredImage
    ? [{ kind: 'featured' as const, src: asset(product.featuredImage) }, { kind: 'photo' as const }]
    : [{ kind: 'photo' as const }];

  return (
    <div className="gallery">
      <figure className="gallery__main">
        {views[active].kind === 'featured' ? (
          <img src={views[active].src} alt={product.name} width={960} height={720} />
        ) : (
          <picture>
            <source
              type="image/webp"
              srcSet={`${base}-480.webp 480w, ${base}-640.webp 640w, ${base}-960.webp 960w`}
              sizes="(max-width: 899px) calc(100vw - 32px), 588px"
            />
            <img
              src={`${base}-960.jpg`}
              srcSet={`${base}-480.jpg 480w, ${base}-640.jpg 640w, ${base}-960.jpg 960w`}
              sizes="(max-width: 899px) calc(100vw - 32px), 588px"
              alt={product.name}
              width={960}
              height={720}
            />
          </picture>
        )}
        {product.badge && (
          <span className="gallery__badge">
            <Badge label={product.badge} />
          </span>
        )}
      </figure>
      {views.length > 1 && (
        <div className="gallery__thumbs" role="group" aria-label="Виды товара">
          {views.map((view, index) => (
            <button
              key={index}
              type="button"
              className={`gallery__thumb${index === active ? ' gallery__thumb--active' : ''}`}
              aria-pressed={index === active}
              aria-label={view.kind === 'featured' ? 'Фирменная иллюстрация' : 'Фото товара'}
              onClick={() => setActive(index)}
            >
              {view.kind === 'featured' ? (
                <img src={view.src} alt="" width={84} height={64} />
              ) : (
                <img src={`${base}-480.webp`} alt="" width={84} height={64} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}