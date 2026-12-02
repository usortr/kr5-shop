import { Icon } from './Icon';

interface RatingStarsProps {
  value: number;
  size?: 'sm' | 'lg';
}

export function RatingStars({ value, size = 'sm' }: RatingStarsProps) {
  return (
    <span className={`stars${size === 'lg' ? ' stars--lg' : ''}`} role="img" aria-label={`Рейтинг ${value} из 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= Math.round(value) ? undefined : 'stars__star--empty'}>
          <Icon name="star" />
        </span>
      ))}
    </span>
  );
}