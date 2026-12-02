import { useFavoritesStore, useIsFavorite } from '../store/favorites';
import { toast } from '../store/toast';
import { Icon } from './Icon';

interface FavoriteButtonProps {
  productId: number;
  productName: string;
  variant?: 'card' | 'panel';
}

export function FavoriteButton({ productId, productName, variant = 'card' }: FavoriteButtonProps) {
  const isFavorite = useIsFavorite(productId);
  const toggle = useFavoritesStore((state) => state.toggle);
  const className = variant === 'card' ? 'product-card__fav' : 'button button--ghost buy-panel__fav';

  return (
    <button
      type="button"
      className={`${className}${variant === 'card' && isFavorite ? ' product-card__fav--active' : ''}`}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? `Убрать из избранного: ${productName}` : `В избранное: ${productName}`}
      onClick={(event) => {
        event.preventDefault();
        toggle(productId);
        if (isFavorite) toast.info(`«${productName}» удалён из избранного`);
        else toast.success(`«${productName}» в избранном`);
      }}
    >
      <Icon name="heart" />
    </button>
  );
}