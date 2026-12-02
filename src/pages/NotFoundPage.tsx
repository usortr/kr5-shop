import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';

export function NotFoundPage() {
  return (
    <div className="page">
      <div className="container">
        <div className="not-found">
          <span className="not-found__code">404</span>
          <h1 style={{ margin: 0 }}>Страница не найдена</h1>
          <p className="not-found__text">
            Возможно, ссылка устарела или товар снят с продажи. Загляните в каталог — там 50 товаров в 5 категориях.
          </p>
          <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/catalog" className="button button--primary button--lg">
              <Icon name="grid" />
              В каталог
            </Link>
            <Link to="/" className="button button--ghost button--lg">На главную</Link>
          </div>
        </div>
      </div>
    </div>
  );
}