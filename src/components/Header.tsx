import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCartCount } from '../store/cart';
import { useFavoritesCount } from '../store/favorites';
import { SearchBar } from './SearchBar';
import { Icon } from './Icon';

const NAV_LINKS = [
  { to: '/', label: 'Главная' },
  { to: '/catalog', label: 'Каталог' },
  { to: '/contacts', label: 'Контакты' },
];

export function Header() {
  const cartCount = useCartCount();
  const favoritesCount = useFavoritesCount();
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="container site-header__inner">
        <Link to="/" className="site-header__logo" aria-label="SpruceMarket — на главную">
          <Icon name="spruce" />
          SpruceMarket
        </Link>

        <div className="site-header__search">
          <SearchBar />
        </div>

        <div className="site-header__actions">
          <NavLink to="/favorites" className={({ isActive }) => `icon-btn${isActive ? ' icon-btn--active' : ''}`} aria-label={`Избранное, товаров: ${favoritesCount}`}>
            <Icon name="heart" />
            <span className="icon-btn__label">Избранное</span>
            {favoritesCount > 0 && (
              <span key={favoritesCount} className="icon-btn__badge">
                {favoritesCount}
              </span>
            )}
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => `icon-btn${isActive ? ' icon-btn--active' : ''}`} aria-label="Мои заказы">
            <Icon name="box" />
            <span className="icon-btn__label">Заказы</span>
          </NavLink>
          <NavLink to="/cart" className={({ isActive }) => `icon-btn${isActive ? ' icon-btn--active' : ''}`} aria-label={`Корзина, товаров: ${cartCount}`}>
            <Icon name="cart" />
            <span className="icon-btn__label">Корзина</span>
            {cartCount > 0 && (
              <span key={cartCount} className="icon-btn__badge">
                {cartCount}
              </span>
            )}
          </NavLink>
          <button
            type="button"
            className={`burger${menuOpen ? ' burger--open' : ''}`}
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="burger__bar" />
            <span className="burger__bar" />
            <span className="burger__bar" />
          </button>
        </div>

        <nav className={`site-nav${menuOpen ? ' site-nav--open' : ''}`} id="main-nav" aria-label="Основная навигация">
          <ul className="site-nav__list">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}