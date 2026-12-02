import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { CATEGORY_LABELS } from '../data/catalog';
import { useUserReviews } from '../store/reviews';
import { getRating } from '../lib/rating';
import { formatPrice, discountPercent, plural } from '../lib/format';
import { ProductImage } from './ProductImage';
import { RatingStars } from './RatingStars';
import { Badge } from './Badge';
import { AddToCartButton } from './AddToCartButton';
import { FavoriteButton } from './FavoriteButton';

interface ProductCardProps {
  product: Product;
  eager?: boolean;
}

export function ProductCard({ product, eager = false }: ProductCardProps) {
  const userReviews = useUserReviews(product.id);
  const { average, count } = getRating(product, userReviews);
  const discount = discountPercent(product.price, product.oldPrice);

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-card__media" tabIndex={-1} aria-hidden="true">
        <ProductImage product={product} className="product-card__img" eager={eager} />
        {product.badge && (
          <span className="product-card__badge">
            <Badge label={product.badge} />
          </span>
        )}
      </Link>
      <FavoriteButton productId={product.id} productName={product.name} />
      <div className="product-card__body">
        <span className="product-card__category">{CATEGORY_LABELS[product.category]}</span>
        <h3 className="product-card__name">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <div className="product-card__rating">
          <RatingStars value={average} />
          <span>{average.toFixed(1)}</span>
          <span>
            · {count} {plural(count, 'отзыв', 'отзыва', 'отзывов')}
          </span>
        </div>
        <div className="product-card__price-row">
          <span className="product-card__price">{formatPrice(product.price)}</span>
          {product.oldPrice && <span className="product-card__old-price">{formatPrice(product.oldPrice)}</span>}
          {discount && <span className="product-card__discount">−{discount}%</span>}
        </div>
        <div className="product-card__actions">
          <AddToCartButton productId={product.id} productName={product.name} />
        </div>
      </div>
    </article>
  );
}