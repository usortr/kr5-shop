import { useRecentStore } from '../store/recent';
import { getProductById } from '../data/catalog';
import { ProductCard } from './ProductCard';
import { Carousel } from './Carousel';

interface RecentlyViewedProps {
  excludeId?: number;
}

export function RecentlyViewed({ excludeId }: RecentlyViewedProps) {
  const ids = useRecentStore((state) => state.ids);
  const products = ids
    .filter((id) => id !== excludeId)
    .map((id) => getProductById(id))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  if (products.length === 0) return null;

  return (
    <section className="section section--tight" aria-label="Недавно просмотренные">
      <div className="container">
        <div className="section__head">
          <h2 className="section__title">Вы недавно смотрели</h2>
        </div>
        <Carousel label="Недавно просмотренные товары">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </Carousel>
      </div>
    </section>
  );
}