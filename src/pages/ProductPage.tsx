import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Product } from '../types';
import { fetchProductById } from '../api/catalog';
import { CATEGORY_LABELS, PRODUCTS } from '../data/catalog';
import { useCartQuantity } from '../store/cart';
import { useUserReviews } from '../store/reviews';
import { useRecentStore } from '../store/recent';
import { getRating } from '../lib/rating';
import { formatPrice, discountPercent, plural } from '../lib/format';
import { ProductGallery } from '../components/ProductGallery';
import { ProductPageSkeleton } from '../components/Skeletons';
import { RatingStars } from '../components/RatingStars';
import { AddToCartButton } from '../components/AddToCartButton';
import { FavoriteButton } from '../components/FavoriteButton';
import { OneClickModal } from '../components/OneClickModal';
import { ReviewsSection } from '../components/ReviewsSection';
import { RecentlyViewed } from '../components/RecentlyViewed';
import { ProductCard } from '../components/ProductCard';
import { Carousel } from '../components/Carousel';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';

export function ProductPage() {
  const { id } = useParams();
  const productId = Number(id);
  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [oneClickOpen, setOneClickOpen] = useState(false);
  const pushRecent = useRecentStore((state) => state.push);
  const quantity = useCartQuantity(Number.isFinite(productId) ? productId : -1);
  const userReviews = useUserReviews(Number.isFinite(productId) ? productId : -1);

  useEffect(() => {
    let cancelled = false;
    setProduct(undefined);
    if (!Number.isFinite(productId)) {
      setProduct(null);
      return;
    }
    fetchProductById(productId).then((data) => {
      if (cancelled) return;
      setProduct(data);
      if (data) pushRecent(data.id);
    });
    return () => {
      cancelled = true;
    };
  }, [productId, pushRecent]);

  if (product === undefined) {
    return (
      <div className="page">
        <div className="container" style={{ paddingBlock: 'var(--space-xl)' }}>
          <ProductPageSkeleton />
        </div>
      </div>
    );
  }

  if (product === null) {
    return (
      <div className="page">
        <div className="container" style={{ paddingBlock: 'var(--space-2xl)' }}>
          <EmptyState icon="search" title="Товар не найден" text="Возможно, он закончился или был снят с продажи.">
            <Link to="/catalog" className="button button--primary" style={{ marginTop: 'var(--space-md)' }}>
              Вернуться в каталог
            </Link>
          </EmptyState>
        </div>
      </div>
    );
  }

  const { average, count } = getRating(product, userReviews);
  const discount = discountPercent(product.price, product.oldPrice);
  const related = PRODUCTS.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 8);

  return (
    <div className="page">
      <div className="container">
        <Breadcrumbs
          items={[
            { label: 'Главная', to: '/' },
            { label: 'Каталог', to: '/catalog' },
            { label: CATEGORY_LABELS[product.category], to: `/catalog?cat=${product.category}` },
            { label: product.name },
          ]}
        />

        <div className="product-detail">
          <ProductGallery product={product} />

          <div className="product-detail__buy">
            <span className="product-detail__category">{CATEGORY_LABELS[product.category]}</span>
            <h1 className="product-detail__title">{product.name}</h1>
            <div className="product-detail__meta">
              <a href="#reviews" className="product-detail__rating">
                <RatingStars value={average} />
                <span className="product-detail__rating-value">{average.toFixed(1)}</span>
                <span>
                  {count} {plural(count, 'отзыв', 'отзыва', 'отзывов')}
                </span>
              </a>
              <span className="product-detail__stock">
                <Icon name="check" />
                В наличии
              </span>
            </div>
            <p className="product-detail__description">{product.description}</p>

            <div className="buy-panel" style={{ marginTop: 'var(--space-lg)' }}>
              <div className="buy-panel__price-row">
                <span className="buy-panel__price">{formatPrice(product.price)}</span>
                {product.oldPrice && <span className="buy-panel__old-price">{formatPrice(product.oldPrice)}</span>}
                {discount && <span className="buy-panel__discount">−{discount}%</span>}
              </div>
              <div className="buy-panel__actions">
                <div className="buy-panel__row">
                  <AddToCartButton productId={product.id} productName={product.name} />
                  <FavoriteButton productId={product.id} productName={product.name} variant="panel" />
                </div>
                <button type="button" className="button button--ghost button--block" onClick={() => setOneClickOpen(true)}>
                  <Icon name="tag" />
                  Купить в 1 клик
                </button>
                {quantity > 0 && (
                  <Link to="/cart" className="button button--ghost button--sm button--block">
                    <Icon name="cart" />
                    В корзине {quantity} шт. — оформить
                  </Link>
                )}
              </div>
              <ul className="buy-panel__delivery" style={{ listStyle: 'none', margin: 0, padding: 'var(--space-sm) 0 0' }}>
                <li><Icon name="truck" /> Курьером 1–3 дня — 390 ₽, бесплатно от 5 000 ₽</li>
                <li><Icon name="box" /> Самовывоз сегодня — бесплатно</li>
                <li><Icon name="shield" /> Гарантия и возврат 14 дней</li>
              </ul>
            </div>
          </div>
        </div>

        <section className="product-section" aria-label="Характеристики">
          <h2 className="product-section__title">Характеристики</h2>
          <div className="table-wrapper">
            <table className="specs-table">
              <tbody>
                {product.specs.map((spec) => (
                  <tr key={spec.label}>
                    <th scope="row">{spec.label}</th>
                    <td>{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <ReviewsSection product={product} />

        {related.length > 0 && (
          <section className="product-section" aria-label="Похожие товары">
            <h2 className="product-section__title">Похожие товары</h2>
            <Carousel label="Похожие товары">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </Carousel>
          </section>
        )}
      </div>

      <RecentlyViewed excludeId={product.id} />

      <OneClickModal product={product} open={oneClickOpen} onClose={() => setOneClickOpen(false)} />
    </div>
  );
}