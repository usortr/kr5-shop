import { Link } from 'react-router-dom';
import { useOrdersStore, orderStatus, ORDER_STATUS_LABELS, type OrderStatus } from '../store/orders';
import { formatPrice, formatDateTime } from '../lib/format';
import { DELIVERY_OPTIONS } from '../lib/checkout';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { EmptyState } from '../components/EmptyState';

const STATUS_STEPS: OrderStatus[] = ['created', 'assembling', 'shipping'];

export function OrdersPage() {
  const orders = useOrdersStore((state) => state.orders);

  return (
    <div className="page">
      <div className="container">
        <Breadcrumbs items={[{ label: 'Главная', to: '/' }, { label: 'Мои заказы' }]} />
        <div className="page-head" style={{ paddingBlock: '0 var(--space-lg)' }}>
          <h1 className="page-head__title">Мои заказы</h1>
          <p className="page-head__note">Заказы сохраняются на этом устройстве — регистрация не нужна.</p>
        </div>

        {orders.length === 0 ? (
          <EmptyState icon="box" title="Заказов пока нет" text="Оформите первый заказ — он появится здесь вместе со статусом доставки.">
            <Link to="/catalog" className="button button--primary" style={{ marginTop: 'var(--space-md)' }}>
              Перейти в каталог
            </Link>
          </EmptyState>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const status = orderStatus(order);
              const statusIndex = STATUS_STEPS.indexOf(status);
              return (
                <article key={order.number} className="order-card">
                  <div className="order-card__head">
                    <span className="order-card__number">{order.number}</span>
                    <span className="order-card__date">{formatDateTime(order.createdAt)}</span>
                    <span className="order-card__status">{ORDER_STATUS_LABELS[status]}</span>
                  </div>
                  <div className="order-card__body">
                    <div className="status-track" aria-label={`Статус: ${ORDER_STATUS_LABELS[status]}`}>
                      {STATUS_STEPS.map((step, index) => (
                        <span key={step} className={`status-step${index <= statusIndex ? ' status-step--done' : ''}`}>
                          {ORDER_STATUS_LABELS[step]}
                        </span>
                      ))}
                    </div>
                    <ul className="order-card__items">
                      {order.items.map((item) => (
                        <li key={item.id} className="order-card__item">
                          <span className="order-card__item-name">
                            <Link to={`/product/${item.id}`}>{item.name}</Link> × {item.quantity}
                          </span>
                          <span className="order-card__item-sum">{formatPrice(item.price * item.quantity)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="order-card__foot">
                      <span>
                        {DELIVERY_OPTIONS[order.delivery.method].label}
                        {order.delivery.address ? ` · ${order.delivery.address}` : ' · Москва, ул. Хвойная, 12'}
                        {order.promo ? ` · промокод ${order.promo}` : ''}
                      </span>
                      <span className="order-card__total">{formatPrice(order.total)}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}