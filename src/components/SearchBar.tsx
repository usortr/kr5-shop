import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { searchProducts, CATEGORY_LABELS } from '../data/catalog';
import { formatPrice } from '../lib/format';
import { asset } from './ProductImage';
import { Icon } from './Icon';

function highlight(name: string, query: string) {
  const term = query.trim().toLowerCase();
  if (!term) return name;
  const index = name.toLowerCase().indexOf(term);
  if (index === -1) return name;
  return (
    <>
      {name.slice(0, index)}
      <mark>{name.slice(index, index + term.length)}</mark>
      {name.slice(index + term.length)}
    </>
  );
}

export function SearchBar() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 150);
    return () => clearTimeout(timer);
  }, [query]);

  const results = useMemo(() => searchProducts(debounced), [debounced]);
  const showDropdown = open && debounced.trim().length >= 2;

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const goToCatalog = () => {
    setOpen(false);
    navigate(`/catalog?q=${encodeURIComponent(query.trim())}`);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!showDropdown) {
      if (event.key === 'Enter' && query.trim()) goToCatalog();
      return;
    }
    const max = results.length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % (max + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? max : index - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0 && activeIndex < max) {
        setOpen(false);
        navigate(`/product/${results[activeIndex].id}`);
      } else {
        goToCatalog();
      }
    }
  };

  return (
    <div className="search" ref={rootRef}>
      <div className="search__box">
        <Icon name="search" />
        <input
          ref={inputRef}
          className="search__input"
          type="search"
          placeholder="Поиск по каталогу…"
          aria-label="Поиск по каталогу"
          aria-expanded={showDropdown}
          aria-controls="search-dropdown"
          role="combobox"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        {query && (
          <button
            type="button"
            className="search__clear"
            aria-label="Очистить поиск"
            onClick={() => {
              setQuery('');
              setDebounced('');
              inputRef.current?.focus();
            }}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      {showDropdown && (
        <div className="search__dropdown" id="search-dropdown" role="listbox" aria-label="Подсказки поиска">
          {results.length === 0 ? (
            <p className="search__empty">Ничего не найдено. Попробуйте другой запрос.</p>
          ) : (
            results.map((product, index) => (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className={`search__item${index === activeIndex ? ' search__item--active' : ''}`}
                role="option"
                aria-selected={index === activeIndex}
                onClick={() => setOpen(false)}
              >
                <img
                  className="search__item-img"
                  src={asset(product.featuredImage ?? `images/products/${product.category}-480.webp`)}
                  alt=""
                  width={52}
                  height={40}
                  loading="lazy"
                />
                <span>
                  <span className="search__item-name">{highlight(product.name, debounced)}</span>
                  <span className="search__item-category" style={{ display: 'block' }}>
                    {CATEGORY_LABELS[product.category]}
                  </span>
                </span>
                <span className="search__item-price">{formatPrice(product.price)}</span>
              </Link>
            ))
          )}
          <Link to={`/catalog?q=${encodeURIComponent(debounced.trim())}`} className="search__all" onClick={() => setOpen(false)}>
            Показать все результаты
          </Link>
        </div>
      )}
    </div>
  );
}