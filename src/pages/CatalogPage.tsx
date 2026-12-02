import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { CatalogFilters, CategoryId, Product, SortOption } from '../types';
import { fetchProducts } from '../api/catalog';
import { CATEGORY_IDS, CATEGORY_LABELS } from '../data/catalog';
import { useReviewsStore } from '../store/reviews';
import { getRating } from '../lib/rating';
import { discountPercent, formatPrice, plural } from '../lib/format';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeletons';
import { FilterPanel } from '../components/FilterPanel';
import { Pagination } from '../components/Pagination';
import { EmptyState } from '../components/EmptyState';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Icon } from '../components/Icon';

const PAGE_SIZE = 12;
const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'popular', label: 'Сначала популярные' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'rating', label: 'По рейтингу' },
  { value: 'discount', label: 'По скидке' },
];

function parseFilters(params: URLSearchParams): CatalogFilters {
  const categories = (params.get('cat') ?? '')
    .split(',')
    .filter((item): item is CategoryId => (CATEGORY_IDS as string[]).includes(item));
  const sortParam = params.get('sort');
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam) ? (sortParam as SortOption) : 'popular';
  const min = params.get('min');
  const max = params.get('max');
  const rating = params.get('rating');
  const page = Number(params.get('page') ?? '1');
  return {
    q: params.get('q') ?? '',
    categories,
    minPrice: min !== null && min !== '' && Number.isFinite(Number(min)) ? Number(min) : null,
    maxPrice: max !== null && max !== '' && Number.isFinite(Number(max)) ? Number(max) : null,
    minRating: rating !== null && rating !== '' && Number.isFinite(Number(rating)) ? Number(rating) : null,
    sort,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

function serializeFilters(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.categories.length > 0) params.set('cat', filters.categories.join(','));
  if (filters.minPrice !== null) params.set('min', String(filters.minPrice));
  if (filters.maxPrice !== null) params.set('max', String(filters.maxPrice));
  if (filters.minRating !== null) params.set('rating', String(filters.minRating));
  if (filters.sort !== 'popular') params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const userReviewsByProduct = useReviewsStore((state) => state.byProduct);

  useEffect(() => {
    let cancelled = false;
    fetchProducts().then((data) => {
      if (!cancelled) setProducts(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const patchFilters = (patch: Partial<CatalogFilters>) => {
    const next = { ...filters, ...patch };
    setSearchParams(serializeFilters(next), { replace: true });
  };

  const resetFilters = () => setSearchParams(new URLSearchParams(), { replace: true });

  const filtered = useMemo(() => {
    if (!products) return [];
    const terms = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let result = products.filter((product) => {
      if (filters.categories.length > 0 && !filters.categories.includes(product.category)) return false;
      if (filters.minPrice !== null && product.price < filters.minPrice) return false;
      if (filters.maxPrice !== null && product.price > filters.maxPrice) return false;
      if (filters.minRating !== null) {
        const { average } = getRating(product, userReviewsByProduct[product.id] ?? []);
        if (average < filters.minRating) return false;
      }
      if (terms.length > 0) {
        const haystack = `${product.name} ${CATEGORY_LABELS[product.category]} ${product.description}`.toLowerCase();
        if (!terms.every((term) => haystack.includes(term))) return false;
      }
      return true;
    });
    result = [...result].sort((a, b) => {
      switch (filters.sort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating': {
          const ratingA = getRating(a, userReviewsByProduct[a.id] ?? []).average;
          const ratingB = getRating(b, userReviewsByProduct[b.id] ?? []).average;
          return ratingB - ratingA;
        }
        case 'discount': {
          const discountA = discountPercent(a.price, a.oldPrice) ?? 0;
          const discountB = discountPercent(b.price, b.oldPrice) ?? 0;
          return discountB - discountA;
        }
        default:
          return b.reviews - a.reviews;
      }
    });
    return result;
  }, [products, filters, userReviewsByProduct]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(filters.page, totalPages);
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const chips: { label: string; onRemove: () => void }[] = [];
  if (filters.q) chips.push({ label: `Поиск: «${filters.q}»`, onRemove: () => patchFilters({ q: '', page: 1 }) });
  for (const category of filters.categories) {
    chips.push({
      label: CATEGORY_LABELS[category],
      onRemove: () => patchFilters({ categories: filters.categories.filter((item) => item !== category), page: 1 }),
    });
  }
  if (filters.minPrice !== null || filters.maxPrice !== null) {
    chips.push({
      label: `Цена: ${filters.minPrice !== null ? formatPrice(filters.minPrice) : '…'} — ${filters.maxPrice !== null ? formatPrice(filters.maxPrice) : '…'}`,
      onRemove: () => patchFilters({ minPrice: null, maxPrice: null, page: 1 }),
    });
  }
  if (filters.minRating !== null) {
    chips.push({ label: `Рейтинг от ${filters.minRating.toFixed(1)}`, onRemove: () => patchFilters({ minRating: null, page: 1 }) });
  }

  return (
    <div className="page">
      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Каталог' }]} />
        <div className="page-head" style={{ paddingBlock: '0 var(--space-md)' }}>
          <h1 className="page-head__title">Каталог</h1>
          <p className="page-head__note">Электроника, аудио, гейминг, умный дом и аксессуары — с доставкой 1–3 дня.</p>
        </div>

        <div className="catalog-layout">
          <div className="catalog__sidebar">
            <FilterPanel filters={filters} onChange={patchFilters} onReset={resetFilters} />
          </div>

          <div>
            <div className="catalog__toolbar">
              <button
                type="button"
                className="button button--ghost button--sm catalog__mobile-filters"
                aria-expanded={mobileFiltersOpen}
                onClick={() => setMobileFiltersOpen((open) => !open)}
              >
                <Icon name="grid" />
                Фильтры{chips.length > 0 ? ` · ${chips.length}` : ''}
              </button>
              <p className="catalog__count" role="status">
                {products === null
                  ? 'Загрузка…'
                  : `Найдено ${filtered.length} ${plural(filtered.length, 'товар', 'товара', 'товаров')}`}
              </p>
              <div className="catalog__sort">
                <label htmlFor="catalog-sort">Сортировка:</label>
                <select
                  id="catalog-sort"
                  value={filters.sort}
                  onChange={(event) => patchFilters({ sort: event.target.value as SortOption, page: 1 })}
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {mobileFiltersOpen && (
              <div className="catalog__mobile-filters" style={{ marginBottom: 'var(--space-md)' }}>
                <FilterPanel filters={filters} onChange={patchFilters} onReset={resetFilters} />
              </div>
            )}

            {chips.length > 0 && (
              <div className="chips">
                {chips.map((chip) => (
                  <span key={chip.label} className="chip">
                    {chip.label}
                    <button type="button" className="chip__remove" onClick={chip.onRemove} aria-label={`Убрать фильтр: ${chip.label}`}>
                      <Icon name="close" />
                    </button>
                  </span>
                ))}
                <button type="button" className="chip chip--reset" onClick={resetFilters}>
                  Сбросить всё
                </button>
              </div>
            )}

            {products === null ? (
              <ProductGridSkeleton count={PAGE_SIZE} />
            ) : pageItems.length === 0 ? (
              <EmptyState icon="search" title="Ничего не найдено" text="Попробуйте изменить запрос или сбросить фильтры.">
                <button type="button" className="button button--ghost" onClick={resetFilters} style={{ marginTop: 'var(--space-md)' }}>
                  Сбросить фильтры
                </button>
              </EmptyState>
            ) : (
              <>
                <div className="products-grid products-grid--wide">
                  {pageItems.map((product, index) => (
                    <ProductCard key={product.id} product={product} eager={index < 4} />
                  ))}
                </div>
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onChange={(nextPage) => {
                    patchFilters({ page: nextPage });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}