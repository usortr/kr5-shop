export function ProductCardSkeleton() {
  return (
    <div className="product-card-skeleton" aria-hidden="true">
      <div className="skeleton product-card-skeleton__img" />
      <div className="product-card-skeleton__body">
        <div className="skeleton product-card-skeleton__line product-card-skeleton__line--short" />
        <div className="skeleton product-card-skeleton__line" />
        <div className="skeleton product-card-skeleton__line product-card-skeleton__line--short" />
        <div className="skeleton product-card-skeleton__line product-card-skeleton__line--price" />
        <div className="skeleton product-card-skeleton__btn" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="products-grid products-grid--wide" role="status" aria-label="Загрузка товаров">
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function ProductPageSkeleton() {
  return (
    <div className="product-detail" role="status" aria-label="Загрузка товара">
      <div className="skeleton" style={{ aspectRatio: '4 / 3' }} />
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="skeleton" style={{ height: 18, width: '30%' }} />
        <div className="skeleton" style={{ height: 34, width: '80%' }} />
        <div className="skeleton" style={{ height: 16, width: '50%' }} />
        <div className="skeleton" style={{ height: 120 }} />
        <div className="skeleton" style={{ height: 180 }} />
      </div>
    </div>
  );
}