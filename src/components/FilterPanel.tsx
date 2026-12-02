import { CATEGORY_IDS, CATEGORY_LABELS, categoryCount } from '../data/catalog';
import type { CatalogFilters, CategoryId } from '../types';
import { Icon } from './Icon';

interface FilterPanelProps {
  filters: CatalogFilters;
  onChange: (patch: Partial<CatalogFilters>) => void;
  onReset: () => void;
}

const RATING_OPTIONS = [4.5, 4, 3.5];

export function FilterPanel({ filters, onChange, onReset }: FilterPanelProps) {
  const toggleCategory = (category: CategoryId) => {
    const categories = filters.categories.includes(category)
      ? filters.categories.filter((item) => item !== category)
      : [...filters.categories, category];
    onChange({ categories, page: 1 });
  };

  const hasActive =
    filters.categories.length > 0 ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.minRating !== null ||
    filters.q !== '';

  return (
    <aside className="filters" aria-label="Фильтры каталога">
      <div className="filters__section">
        <h2 className="filters__title">Категории</h2>
        <div className="filters__categories">
          {CATEGORY_IDS.map((category) => (
            <label key={category} className="filters__check">
              <input
                type="checkbox"
                checked={filters.categories.includes(category)}
                onChange={() => toggleCategory(category)}
              />
              {CATEGORY_LABELS[category]}
              <span className="filters__check-count">{categoryCount(category)}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="filters__section">
        <h2 className="filters__title">Цена, ₽</h2>
        <div className="filters__price-row">
          <input
            className="filters__price-input"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="От"
            aria-label="Цена от"
            value={filters.minPrice ?? ''}
            onChange={(event) =>
              onChange({ minPrice: event.target.value === '' ? null : Number(event.target.value), page: 1 })
            }
          />
          <input
            className="filters__price-input"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="До"
            aria-label="Цена до"
            value={filters.maxPrice ?? ''}
            onChange={(event) =>
              onChange({ maxPrice: event.target.value === '' ? null : Number(event.target.value), page: 1 })
            }
          />
        </div>
      </div>

      <div className="filters__section">
        <h2 className="filters__title">Рейтинг</h2>
        {RATING_OPTIONS.map((rating) => (
          <button
            key={rating}
            type="button"
            className={`filters__rating-btn${filters.minRating === rating ? ' filters__rating-btn--active' : ''}`}
            aria-pressed={filters.minRating === rating}
            onClick={() => onChange({ minRating: filters.minRating === rating ? null : rating, page: 1 })}
          >
            <span className="stars">
              <Icon name="star" />
            </span>
            от {rating.toFixed(1)}
          </button>
        ))}
      </div>

      {hasActive && (
        <button type="button" className="button button--ghost button--sm" onClick={onReset}>
          <Icon name="close" />
          Сбросить фильтры
        </button>
      )}
    </aside>
  );
}