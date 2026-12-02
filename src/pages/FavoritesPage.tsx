import { Link } from 'react-router-dom';
import { getProductById } from '../data/catalog';
import { useFavoritesStore } from '../store/favorites';
import { useCartStore } from '../store/cart';
import { toast } from '../store/toast';
import { plural } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';

export function FavoritesPage() {
  const ids = useFavoritesStore((state) => state.ids);
  const clearFavorites = useFavoritesStore((state) => state.clear);
  const addToCart = useCartStore((state) => state.add);

  const products = ids
    .map((id) => getProductById(id))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  const addAll = () => {
    products.forEach((product) => addToCart(product.id));
    toast.success(`Все товары (${products.length}) добавлены в корзину`);
  };

  return (
    <div className="page">
      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Избранное' }]} />
        <div className="favorites__head">
          <h1 className="favorites__title">Избранное</h1>
          {products.length > 0 && (
            <div className="favorites__actions">
              <button type="button" className="button button--primary button--sm" onClick={addAll}>
                <Icon name="cart" />
                Всё в корзину
              </button>
              <button
                type="button"
                className="button button--ghost button--sm"
                onClick={() => {
                  clearFavorites();
                  toast.info('Избранное очищено');
                }}
              >
                <Icon name="trash" />
                Очистить
              </button>
            </div>
          )}
        </div>

        {products.length === 0 ? (
          <EmptyState icon="heart" title="В избранном пока пусто" text="Нажимайте на сердечко на карточках товаров, чтобы сохранить их здесь.">
            <Link to="/catalog" className="button button--primary" style={{ marginTop: 'var(--space-md)' }}>
              Перейти в каталог
            </Link>
          </EmptyState>
        ) : (
          <>
            <p style={{ color: 'var(--color-muted)', marginBottom: 'var(--space-lg)' }}>
              {products.length} {plural(products.length, 'товар', 'товара', 'товаров')} сохранено — список не потеряется после перезагрузки.
            </p>
            <div className="products-grid products-grid--wide">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}