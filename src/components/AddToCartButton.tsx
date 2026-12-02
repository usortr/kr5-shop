import { useCartStore, useCartQuantity } from '../store/cart';
import { toast } from '../store/toast';
import { Icon } from './Icon';

interface AddToCartButtonProps {
  productId: number;
  productName: string;
  compact?: boolean;
}

export function AddToCartButton({ productId, productName, compact = false }: AddToCartButtonProps) {
  const quantity = useCartQuantity(productId);
  const add = useCartStore((state) => state.add);
  const decrease = useCartStore((state) => state.decrease);

  if (quantity === 0) {
    return (
      <button
        type="button"
        className={`button button--primary add-to-cart${compact ? ' button--sm' : ''}`}
        onClick={() => {
          add(productId);
          toast.success(`«${productName}» добавлен в корзину`);
        }}
      >
        <Icon name="cart" />
        В корзину
      </button>
    );
  }

  return (
    <div className={`stepper add-to-cart--in-cart${compact ? ' stepper--sm' : ''}`}>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => decrease(productId)}
        aria-label={`Уменьшить количество: ${productName}`}
      >
        −
      </button>
      <span className="stepper__value" aria-label={`Количество: ${quantity}`}>
        {quantity}
      </span>
      <button
        type="button"
        className="stepper__btn"
        onClick={() => add(productId)}
        aria-label={`Увеличить количество: ${productName}`}
      >
        +
      </button>
    </div>
  );
}