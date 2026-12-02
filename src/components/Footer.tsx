import { Link } from 'react-router-dom';
import { CATEGORY_IDS, CATEGORY_LABELS } from '../data/catalog';
import { Icon } from './Icon';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <span className="site-footer__logo">
              <Icon name="spruce" />
              SpruceMarket
            </span>
            <p className="site-footer__about">
              Интернет-магазин техники для жизни и работы: электроника, аудио, гейминг, умный дом и аксессуары.
              Доставляем по всей России за 1–3 дня.
            </p>
          </div>
          <nav aria-label="Каталог в подвале">
            <h3 className="site-footer__title">Каталог</h3>
            <ul className="site-footer__list">
              {CATEGORY_IDS.map((category) => (
                <li key={category}>
                  <Link to={`/catalog?cat=${category}`}>{CATEGORY_LABELS[category]}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Покупателям">
            <h3 className="site-footer__title">Покупателям</h3>
            <ul className="site-footer__list">
              <li><Link to="/favorites">Избранное</Link></li>
              <li><Link to="/orders">Мои заказы</Link></li>
              <li><Link to="/contacts">Доставка и оплата</Link></li>
              <li><Link to="/contacts">Возврат и гарантия</Link></li>
              <li><Link to="/contacts">Обратная связь</Link></li>
            </ul>
          </nav>
          <div>
            <h3 className="site-footer__title">Контакты</h3>
            <div className="site-footer__contact">
              <span><strong>+7 (495) 120-45-67</strong><br />ежедневно с 9:00 до 21:00</span>
              <span><a href="mailto:hello@sprucemarket.ru">hello@sprucemarket.ru</a></span>
              <span>Москва, ул. Хвойная, 12<br />пункт выдачи — ежедневно 10:00–22:00</span>
            </div>
          </div>
        </div>
        <div className="site-footer__bottom">
          <span>© 2026 SpruceMarket. Все права защищены.</span>
          <span className="site-footer__payments" aria-label="Способы оплаты">
            <span className="payment-mark">МИР</span>
            <span className="payment-mark">VISA</span>
            <span className="payment-mark">MASTERCARD</span>
            <span className="payment-mark">SBP</span>
          </span>
        </div>
      </div>
    </footer>
  );
}