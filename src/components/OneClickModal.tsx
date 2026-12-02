import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Order, Product } from '../types';
import { useOrdersStore, generateOrderNumber } from '../store/orders';
import { toast } from '../store/toast';
import { computeTotals } from '../lib/checkout';
import { formatPrice, formatPhoneInput, isValidPhone } from '../lib/format';
import { Modal } from './Modal';
import { Icon } from './Icon';

interface OneClickModalProps {
  product: Product;
  open: boolean;
  onClose: () => void;
}

export function OneClickModal({ product, open, onClose }: OneClickModalProps) {
  const addOrder = useOrdersStore((state) => state.addOrder);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(true);
  const [errors, setErrors] = useState<{ name?: string; phone?: string; consent?: string }>({});
  const [placed, setPlaced] = useState<Order | null>(null);

  const close = () => {
    onClose();
    setPlaced(null);
    setErrors({});
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (name.trim().length < 2) nextErrors.name = 'Укажите имя (от 2 символов).';
    if (!isValidPhone(phone)) nextErrors.phone = 'Телефон в формате +7 (999) 000-00-00.';
    if (!consent) nextErrors.consent = 'Нужно согласие на обработку данных.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const totals = computeTotals(product.price, null, 'pickup');
    const order: Order = {
      number: generateOrderNumber(),
      createdAt: Date.now(),
      items: [{ id: product.id, name: product.name, price: product.price, quantity: 1 }],
      subtotal: totals.subtotal,
      discount: totals.discount,
      deliveryCost: totals.deliveryCost,
      total: totals.total,
      promo: null,
      delivery: { method: 'pickup', address: null },
      customer: { name: name.trim(), phone },
      comment: null,
    };
    addOrder(order);
    setPlaced(order);
    toast.success(`Заказ ${order.number} оформлен`);
  };

  return (
    <Modal open={open} onClose={close} title={placed ? 'Заказ оформлен' : 'Купить в 1 клик'}>
      {placed ? (
        <div className="order-success">
          <span className="order-success__icon">
            <Icon name="check" />
          </span>
          <h3 style={{ margin: 0 }}>
            Заказ <span className="order-success__number">{placed.number}</span> принят
          </h3>
          <p style={{ color: 'var(--color-muted)' }}>
            {product.name} · {formatPrice(placed.total)}. Менеджер перезвонит в течение 15 минут для подтверждения.
            Самовывоз сегодня из пункта выдачи.
          </p>
          <div className="order-success__actions">
            <Link to="/orders" className="button button--primary" onClick={close}>Мои заказы</Link>
            <button type="button" className="button button--ghost" onClick={close}>Продолжить покупки</button>
          </div>
        </div>
      ) : (
        <form className="form" onSubmit={submit} noValidate>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
            {product.name} · <strong style={{ color: 'var(--color-text)' }}>{formatPrice(product.price)}</strong>.
            Оставьте контакты — оформим заказ без регистрации, самовывоз сегодня.
          </p>
          <div className={`form__field${errors.name ? ' form__field--invalid' : ''}`}>
            <label className="form__label" htmlFor="oneclick-name">Имя</label>
            <input
              id="oneclick-name"
              className="form__input"
              type="text"
              autoComplete="name"
              placeholder="Как к вам обращаться"
              value={name}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <span className="form__error">{errors.name}</span>}
          </div>
          <div className={`form__field${errors.phone ? ' form__field--invalid' : ''}`}>
            <label className="form__label" htmlFor="oneclick-phone">Телефон</label>
            <input
              id="oneclick-phone"
              className="form__input"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+7 (999) 000-00-00"
              value={phone}
              onChange={(event) => setPhone(formatPhoneInput(event.target.value))}
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone && <span className="form__error">{errors.phone}</span>}
          </div>
          <div className={`form__field${errors.consent ? ' form__field--invalid' : ''}`}>
            <label className="checkbox">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
              Согласен на обработку персональных данных
            </label>
            {errors.consent && <span className="form__error">{errors.consent}</span>}
          </div>
          <button type="submit" className="button button--primary button--lg button--block">
            <Icon name="check" />
            Оформить заказ
          </button>
        </form>
      )}
    </Modal>
  );
}