import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { fetchProducts } from '../api/catalog';
import { CATEGORY_IDS, CATEGORY_LABELS, categoryCount } from '../data/catalog';
import { asset } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/Skeletons';
import { RecentlyViewed } from '../components/RecentlyViewed';
import { Icon } from '../components/Icon';
import { toast } from '../store/toast';

const FEATURES = [
  { icon: 'truck', title: 'Доставка 1–3 дня', text: 'Курьером до двери или самовывоз сегодня из пункта выдачи.' },
  { icon: 'shield', title: 'Гарантия до 3 лет', text: 'Официальная гарантия на всю технику и сервисная поддержка.' },
  { icon: 'refresh', title: 'Возврат 14 дней', text: 'Не подошёл товар — вернём деньги без лишних вопросов.' },
  { icon: 'support', title: 'Поддержка 24/7', text: 'Поможем с выбором и ответим на вопросы в любое время.' },
];

export function HomePage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const heroMediaRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetchProducts().then((data) => {
      if (!cancelled) setProducts(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (heroMediaRef.current) {
          const offset = Math.min(window.scrollY * 0.08, 40);
          heroMediaRef.current.style.transform = `translateY(${offset}px)`;
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const hits = products?.filter((product) => product.badge === 'ХИТ') ?? [];

  return (
    <div className="page">
      <section className="hero">
        <div className="hero__glow" aria-hidden="true" />
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="hero__eyebrow">
              <Icon name="spruce" />
              Техника для жизни и работы
            </p>
            <h1 className="hero__title">SpruceMarket</h1>
            <p className="hero__text">
              Электроника, аудио, гейминг, умный дом и аксессуары — 50 проверенных товаров с гарантией,
              быстрой доставкой и возвратом 14 дней.
            </p>
            <div className="hero__actions">
              <Link to="/catalog" className="button button--primary button--lg">
                <Icon name="grid" />
                Перейти в каталог
              </Link>
              <a href="#hits" className="button button--ghost button--lg">Хиты продаж</a>
            </div>
            <ul className="hero__stats">
              <li><span className="hero__stat-value">50</span>товаров в каталоге</li>
              <li><span className="hero__stat-value">5</span>категорий техники</li>
              <li><span className="hero__stat-value">1–3</span>дня доставки</li>
            </ul>
          </div>
          <picture className="hero__media" ref={heroMediaRef}>
            <source media="(min-width: 1200px)" type="image/webp" srcSet={asset('images/hero-desktop.webp')} />
            <source media="(min-width: 1200px)" srcSet={asset('images/hero-desktop.jpg')} />
            <source media="(min-width: 768px)" type="image/webp" srcSet={asset('images/hero-tablet.webp')} />
            <source media="(min-width: 768px)" srcSet={asset('images/hero-tablet.jpg')} />
            <source type="image/webp" srcSet={asset('images/hero-mobile.webp')} />
            <img src={asset('images/hero-mobile.jpg')} alt="Витрина техники SpruceMarket" width={640} height={480} />
          </picture>
        </div>
      </section>

      <section className="section" aria-label="Категории">
        <div className="container">
          <div className="section__head">
            <h2 className="section__title">Категории</h2>
            <Link to="/catalog" className="section__link">Весь каталог →</Link>
          </div>
          <div className="category-tiles">
            {CATEGORY_IDS.map((category, index) => (
              <Link
                key={category}
                to={`/catalog?cat=${category}`}
                className={`category-tile${index === 0 ? ' category-tile--wide' : ''}`}
              >
                <img
                  className="category-tile__img"
                  src={asset(`images/products/${category}-640.webp`)}
                  alt=""
                  width={640}
                  height={480}
                  loading="lazy"
                />
                <span>
                  <span className="category-tile__name">{CATEGORY_LABELS[category]}</span>
                  <span className="category-tile__count">{categoryCount(category)} товаров</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="hits" aria-label="Хиты продаж">
        <div className="container">
          <div className="section__head">
            <h2 className="section__title">Хиты продаж</h2>
            <Link to="/catalog?sort=popular" className="section__link">Смотреть все →</Link>
          </div>
          {products === null ? (
            <ProductGridSkeleton count={6} />
          ) : (
            <div className="products-grid">
              {hits.map((product, index) => (
                <ProductCard key={product.id} product={product} eager={index < 3} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section--tight" aria-label="Промокод">
        <div className="container">
          <div className="promo-banner">
            <div className="promo-banner__text">
              <h2 className="promo-banner__title">Скидка 10% на первый заказ</h2>
              <p className="promo-banner__note">Примените промокод в корзине — скидка посчитается автоматически.</p>
            </div>
            <button
              type="button"
              className="promo-banner__code"
              onClick={() => {
                navigator.clipboard?.writeText('SPRUCE10').catch(() => undefined);
                toast.info('Промокод SPRUCE10 скопирован');
              }}
              aria-label="Скопировать промокод SPRUCE10"
            >
              SPRUCE10
            </button>
          </div>
        </div>
      </section>

      <section className="section" aria-label="Преимущества">
        <div className="container">
          <div className="features">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="feature">
                <span className="feature__icon">
                  <Icon name={feature.icon} />
                </span>
                <div>
                  <h3 className="feature__title">{feature.title}</h3>
                  <p className="feature__text">{feature.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RecentlyViewed />
    </div>
  );
}