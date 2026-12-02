import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Order } from '../types';
import { getProductById } from '../data/catalog';
import { useCartStore, useCartSubtotal, cartCount } from '../store/cart';
import { useOrdersStore, generateOrderNumber } from '../store/orders';
import { toast } from '../store/toast';
import { computeTotals, validatePromo, PROMOS, DELIVERY_OPTIONS, type DeliveryMethod } from '../lib/checkout';
import { formatPrice, formatPhoneInput, isValidPhone, plural } from '../lib/format';
import { asset } from '../components/ProductImage';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/EmptyState';
import { Icon } from '../components/Icon';

export function CartPage() {
  const items = useCartStore((state) => state.items);
  const add = useCartStore((state) => state.add);
  const decrease = useCartStore((state) => state.decrease);
  const remove = useCartStore((state) => state.remove);
  const clearCart = useCartStore((state) => state.clear);
  const subtotal = useCartSubtotal();
  const addOrder = useOrdersStore((state) => state.addOrder);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [method, setMethod] = useState<DeliveryMethod>('pickup');
  const [address, setAddress] = useState('');
  const [comment, setComment] = useState('');
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  const [placed, setPlaced] = useState<Order | null>(null);

  const totals = useMemo(() => computeTotals(subtotal, promo, method), [subtotal, promo, method]);
  const count = cartCount(items);

  const applyPromo = () => {
    const result = validatePromo(promoInput, subtotal);
    if (!result.ok) {
      setPromoError(result.message);
      return;
    }
    setPromo(promoInput.trim().toUpperCase());
    setPromoError('');
    setPromoInput('');
    toast.success(`Промокод применён: ${result.message}`);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = 'Укажите имя (от 2 символов).';
    if (!isValidPhone(phone)) nextErrors.phone = 'Телефон в формате +7 (999) 000-00-00.';
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Проверьте адрес почты.';
    if (method === 'courier' && address.trim().length < 5) nextErrors.address = 'Укажите адрес доставки.';
    if (!consent) nextErrors.consent = 'Нужно согласие на обработку данных.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error('Проверьте выделенные поля формы');
      return;
    }

    const orderItems = items
      .map((item) => {
        const product = getProductById(item.id);
        return product ? { id: product.id, name: product.name, price: product.price, quantity: item.quantity } : null;
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    const order: Order = {
      number: generateOrderNumber(),
      createdAt: Date.now(),
      items: orderItems,
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryCost: totals.deliveryCost,
      total: totals.total,
      promo,
      delivery: { method, address: method === 'courier' ? address.trim() : null },
      customer: { name: name.trim(), phone },
      comment: comment.trim() || null,
    };
    addOrder(order);
    clearCart();
    setPlaced(order);
    toast.success(`Заказ ${order.number} оформлен`);
    window.scrollTo({ top: 0 });
  };

  if (placed) {
    return (
      <div className="page">
        <div className="container" style={{ paddingBlock: 'var(--space-2xl)', maxWidth: 720 }}>
          <div className="order-success">
            <span className="order-success__icon">
              <Icon name="check" />
            </span>
            <h1 style={{ margin: 0 }}>
              Заказ <span className="order-success__number">{placed.number}</span> оформлен
            </h1>
            <p style={{ color: 'var(--color-muted)' }}>
              {placed.items.reduce((sum, item) => sum + item.quantity, 0)}{' '}
              {plural(placed.items.reduce((sum, item) => sum + item.quantity, 0), 'товар', 'товара', 'товаров')} на сумму{' '}
              <strong style={{ color: 'var(--color-text)' }}>{formatPrice(placed.total)}</strong>.
              {placed.delivery.method === 'courier'
                ? ' Курьер свяжется с вами для подтверждения времени доставки.'
                : ' Самовывоз сегодня из пункта выдачи: Москва, ул. Хвойная, 12.'}{' '}
              Статус заказа — в разделе «Мои заказы».
            </p>
            <div className="order-success__actions">
              <Link to="/orders" className="button button--primary button--lg">Мои заказы</Link>
              <Link to="/catalog" className="button button--ghost button--lg">Продолжить покупки</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page">
        <div className="container">
          <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Корзина' }]} />
          <div style={{ paddingBlock: 'var(--space-xl)' }}>
            <EmptyState icon="cart" title="Корзина пуста" text="Добавьте товары из каталога — оформить заказ можно за пару минут.">
              <Link to="/catalog" className="button button--primary" style={{ marginTop: 'var(--space-md)' }}>
                Перейти в каталог
              </Link>
            </EmptyState>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Корзина' }]} />
        <div className="page-head" style={{ paddingBlock: '0 var(--space-lg)' }}>
          <h1 className="page-head__title">Оформление заказа</h1>
          <p className="page-head__note">
            {count} {plural(count, 'товар', 'товара', 'товаров')} в корзине — заполните форму, и заказ готов.
          </p>
        </div>

        <form className="checkout" onSubmit={submit} noValidate>
          <div>
            <div className="cart-list" style={{ marginBottom: 'var(--space-xl)' }}>
              {items.map((item) => {
                const product = getProductById(item.id);
                if (!product) return null;
                return (
                  <article key={item.id} className="cart-item">
                    <div className="cart-item__info">
                      <img
                        className="cart-item__thumb"
                        src={asset(product.featuredImage ?? `images/products/${product.category}-480.webp`)}
                        alt=""
                        width={88}
                        height={66}
                        loading="lazy"
                      />
                      <div style={{ minWidth: 0 }}>
                        <h3 className="cart-item__title">
                          <Link to={`/product/${product.id}`}>{product.name}</Link>
                        </h3>
                        <p className="cart-item__price">{formatPrice(product.price)} за шт.</p>
                      </div>
                    </div>
                    <div className="cart-item__controls">
                      <div className="stepper stepper--sm">
                        <button type="button" className="stepper__btn" onClick={() => decrease(item.id)} aria-label={`Уменьшить количество: ${product.name}`}>−</button>
                        <span className="stepper__value">{item.quantity}</span>
                        <button type="button" className="stepper__btn" onClick={() => add(item.id)} aria-label={`Увеличить количество: ${product.name}`}>+</button>
                      </div>
                      <span className="cart-item__line-total">{formatPrice(product.price * item.quantity)}</span>
                      <button type="button" className="cart-item__remove" onClick={() => remove(item.id)} aria-label={`Удалить из корзины: ${product.name}`}>
                        <Icon name="trash" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="checkout__form-section">
              <h2 className="checkout__subtitle">Получатель</h2>
              <div className="form form--two-col">
                <div className={`form__field${errors.name ? ' form__field--invalid' : ''}`}>
                  <label className="form__label" htmlFor="order-name">Имя</label>
                  <input id="order-name" className="form__input" type="text" autoComplete="name" placeholder="Как к вам обращаться"
                    value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} />
                  {errors.name && <span className="form__error">{errors.name}</span>}
                </div>
                <div className={`form__field${errors.phone ? ' form__field--invalid' : ''}`}>
                  <label className="form__label" htmlFor="order-phone">Телефон</label>
                  <input id="order-phone" className="form__input" type="tel" inputMode="tel" autoComplete="tel" placeholder="+7 (999) 000-00-00"
                    value={phone} onChange={(event) => setPhone(formatPhoneInput(event.target.value))} aria-invalid={Boolean(errors.phone)} />
                  {errors.phone && <span className="form__error">{errors.phone}</span>}
                </div>
                <div className={`form__field form__field--wide${errors.email ? ' form__field--invalid' : ''}`}>
                  <label className="form__label form__label--optional" htmlFor="order-email">Электронная почта</label>
                  <input id="order-email" className="form__input" type="email" autoComplete="email" placeholder="Для чека и статуса заказа"
                    value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} />
                  {errors.email && <span className="form__error">{errors.email}</span>}
                </div>
              </div>

              <h2 className="checkout__subtitle">Доставка</h2>
              <div className="radio-cards" role="radiogroup" aria-label="Способ доставки">
                {(Object.keys(DELIVERY_OPTIONS) as DeliveryMethod[]).map((option) => (
                  <label key={option} className={`radio-card${method === option ? ' radio-card--checked' : ''}`}>
                    <input type="radio" name="delivery" value={option} checked={method === option} onChange={() => setMethod(option)} />
                    <span>
                      <span className="radio-card__title">{DELIVERY_OPTIONS[option].label}</span>
                      <span className="radio-card__note" style={{ display: 'block' }}>{DELIVERY_OPTIONS[option].note}</span>
                    </span>
                    <span className="radio-card__price">
                      {option === 'courier' && totals.deliveryCost === 0 ? 'Бесплатно' : DELIVERY_OPTIONS[option].cost === 0 ? 'Бесплатно' : formatPrice(DELIVERY_OPTIONS[option].cost)}
                    </span>
                  </label>
                ))}
              </div>
              {method === 'courier' && (
                <div className={`form__field${errors.address ? ' form__field--invalid' : ''}`}>
                  <label className="form__label" htmlFor="order-address">Адрес доставки</label>
                  <input id="order-address" className="form__input" type="text" autoComplete="street-address" placeholder="Город, улица, дом, квартира"
                    value={address} onChange={(event) => setAddress(event.target.value)} aria-invalid={Boolean(errors.address)} />
                  {errors.address && <span className="form__error">{errors.address}</span>}
                </div>
              )}

              <div className="form__field">
                <label className="form__label form__label--optional" htmlFor="order-comment">Комментарий к заказу</label>
                <textarea id="order-comment" className="form__textarea" maxLength={600} placeholder="Код домофона, удобное время звонка…"
                  value={comment} onChange={(event) => setComment(event.target.value)} />
              </div>

              <div className={`form__field${errors.consent ? ' form__field--invalid' : ''}`}>
                <label className="checkbox">
                  <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                  Согласен на обработку персональных данных и с условиями оферты
                </label>
                {errors.consent && <span className="form__error">{errors.consent}</span>}
              </div>
            </div>
          </div>

          <div className="checkout__side">
            <div className="summary-box">
              <h2 className="summary-box__title">Ваш заказ</h2>
              <div className="summary-rows">
                <div className="summary-row">
                  <span>{count} {plural(count, 'товар', 'товара', 'товаров')}</span>
                  <span className="summary-row__value">{formatPrice(totals.subtotal)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="summary-row summary-row--discount">
                    <span>Скидка{promo ? ` · ${promo}` : ''}</span>
                    <span className="summary-row__value">−{formatPrice(totals.discount)}</span>
                  </div>
                )}
                <div className="summary-row">
                  <span>Доставка · {DELIVERY_OPTIONS[method].label.toLowerCase()}</span>
                  <span className="summary-row__value">{totals.deliveryCost === 0 ? 'Бесплатно' : formatPrice(totals.deliveryCost)}</span>
                </div>
                <div className="summary-row summary-row--total">
                  <span>Итого</span>
                  <span className="summary-row__value">{formatPrice(totals.total)}</span>
                </div>
              </div>

              {promo ? (
                <div className="promo-applied">
                  <Icon name="tag" />
                  <span className="promo-applied__code">{promo}</span>
                  <span style={{ color: 'var(--color-muted)' }}>{PROMOS[promo].label}</span>
                  <button type="button" className="promo-applied__remove" onClick={() => setPromo(null)} aria-label="Убрать промокод">
                    <Icon name="close" />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="promo-form">
                    <input
                      className="promo-form__input"
                      type="text"
                      placeholder="Промокод"
                      aria-label="Промокод"
                      value={promoInput}
                      onChange={(event) => {
                        setPromoInput(event.target.value);
                        setPromoError('');
                      }}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          applyPromo();
                        }
                      }}
                    />
                    <button type="button" className="button button--ghost" onClick={applyPromo} disabled={!promoInput.trim()}>
                      Применить
                    </button>
                  </div>
                  {promoError && <span className="form__error" style={{ display: 'block', marginTop: 6 }}>{promoError}</span>}
                </div>
              )}

              <button type="submit" className="button button--primary button--lg button--block">
                <Icon name="check" />
                Оформить заказ · {formatPrice(totals.total)}
              </button>
              <p className="form__hint" style={{ textAlign: 'center' }}>
                Нажимая кнопку, вы соглашаетесь с условиями оферты. Оплата при получении или онлайн — менеджер подтвердит заказ звонком.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}