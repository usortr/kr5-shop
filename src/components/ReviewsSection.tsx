import { useMemo, useState, type FormEvent } from 'react';
import type { Product, Review } from '../types';
import { useReviewsStore, useUserReviews } from '../store/reviews';
import { toast } from '../store/toast';
import { getRating, getRatingDistribution, mergeReviews } from '../lib/rating';
import { formatDate, plural } from '../lib/format';
import { RatingStars } from './RatingStars';
import { Icon } from './Icon';
import { EmptyState } from './EmptyState';

interface ReviewsSectionProps {
  product: Product;
}

type ReviewSort = 'new' | 'rating';

export function ReviewsSection({ product }: ReviewsSectionProps) {
  const userReviews = useUserReviews(product.id);
  const addReview = useReviewsStore((state) => state.addReview);
  const [sort, setSort] = useState<ReviewSort>('new');
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<{ author?: string; rating?: string; text?: string }>({});

  const { average, count } = getRating(product, userReviews);
  const distribution = getRatingDistribution(product, userReviews);
  const distributionTotal = distribution.reduce((a, b) => a + b, 0);

  const reviews = useMemo(() => {
    const merged = mergeReviews(product, userReviews);
    const ownDates = new Set(userReviews.map((review) => review.date + review.author));
    const sorted = [...merged].sort((a, b) =>
      sort === 'rating' ? b.rating - a.rating || b.date.localeCompare(a.date) : b.date.localeCompare(a.date),
    );
    return sorted.map((review) => ({ review, own: ownDates.has(review.date + review.author) }));
  }, [product, userReviews, sort]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (author.trim().length < 2) nextErrors.author = 'Представьтесь, пожалуйста (от 2 символов).';
    if (rating === 0) nextErrors.rating = 'Поставьте оценку от 1 до 5.';
    if (text.trim().length < 10) nextErrors.text = 'Расскажите чуть подробнее (от 10 символов).';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const review: Review = {
      author: author.trim(),
      rating,
      date: new Date().toISOString().slice(0, 10),
      text: text.trim(),
    };
    addReview(product.id, review);
    setAuthor('');
    setRating(0);
    setText('');
    toast.success('Спасибо! Ваш отзыв опубликован.');
  };

  return (
    <section className="product-section reviews" id="reviews" aria-label="Отзывы">
      <h2 className="product-section__title">
        Отзывы <span style={{ color: 'var(--color-muted)', fontSize: '0.9em' }}>· {count}</span>
      </h2>

      <div className="reviews__summary">
        <div className="reviews__average">
          <span className="reviews__average-value">{average.toFixed(1)}</span>
          <RatingStars value={average} size="lg" />
          <span className="reviews__average-count">
            {count} {plural(count, 'оценка', 'оценки', 'оценок')}
          </span>
        </div>
        <div className="reviews__distribution">
          {distribution.map((value, index) => (
            <div key={index} className="dist-row">
              <span>{5 - index} ★</span>
              <span className="dist-row__bar">
                <span
                  className="dist-row__fill"
                  style={{ width: distributionTotal > 0 ? `${(value / distributionTotal) * 100}%` : '0%' }}
                />
              </span>
              <span className="dist-row__count">{value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="reviews__toolbar">
        <div className="reviews__sort">
          <label htmlFor="review-sort">Сортировка:</label>
          <select id="review-sort" value={sort} onChange={(event) => setSort(event.target.value as ReviewSort)}>
            <option value="new">Сначала новые</option>
            <option value="rating">Сначала высокие оценки</option>
          </select>
        </div>
      </div>

      {reviews.length === 0 ? (
        <EmptyState icon="star" title="Отзывов пока нет" text="Будьте первым — поделитесь впечатлениями о товаре." />
      ) : (
        <div className="reviews__list">
          {reviews.map(({ review, own }, index) => (
            <article key={`${review.author}-${review.date}-${index}`} className={`review-card${own ? ' review-card--own' : ''}`}>
              <div className="review-card__head">
                <span className="review-card__author">{review.author}</span>
                {own && <span className="review-card__own-mark">Ваш отзыв</span>}
                <RatingStars value={review.rating} />
                <span className="review-card__date">{formatDate(review.date)}</span>
              </div>
              <p className="review-card__text">{review.text}</p>
            </article>
          ))}
        </div>
      )}

      <form className="review-form" onSubmit={submit} noValidate>
        <h3 className="review-form__title">Оставить отзыв</h3>
        <div className={`form__field${errors.rating ? ' form__field--invalid' : ''}`}>
          <span className="form__label" id="rating-label">Ваша оценка</span>
          <div className="star-input" role="radiogroup" aria-labelledby="rating-label">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                role="radio"
                aria-checked={rating === star}
                aria-label={`${star} ${plural(star, 'звезда', 'звезды', 'звёзд')}`}
                className={`star-input__btn${star <= (hoverRating || rating) ? ' star-input__btn--active' : ''}`}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
              >
                <Icon name="star" />
              </button>
            ))}
          </div>
          {errors.rating && <span className="form__error">{errors.rating}</span>}
        </div>
        <div className={`form__field${errors.author ? ' form__field--invalid' : ''}`}>
          <label className="form__label" htmlFor="review-author">Имя</label>
          <input
            id="review-author"
            className="form__input"
            type="text"
            maxLength={40}
            placeholder="Как вас подписать"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            aria-invalid={Boolean(errors.author)}
          />
          {errors.author && <span className="form__error">{errors.author}</span>}
        </div>
        <div className={`form__field${errors.text ? ' form__field--invalid' : ''}`}>
          <label className="form__label" htmlFor="review-text">Отзыв</label>
          <textarea
            id="review-text"
            className="form__textarea"
            maxLength={1200}
            placeholder="Что понравилось, что можно улучшить?"
            value={text}
            onChange={(event) => setText(event.target.value)}
            aria-invalid={Boolean(errors.text)}
          />
          {errors.text && <span className="form__error">{errors.text}</span>}
        </div>
        <button type="submit" className="button button--primary">Опубликовать отзыв</button>
      </form>
    </section>
  );
}