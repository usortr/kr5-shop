import { useRef, type ReactNode } from 'react';
import { Icon } from './Icon';

interface CarouselProps {
  label: string;
  children: ReactNode;
}

export function Carousel({ label, children }: CarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollBy = (direction: number) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: 'smooth' });
  };

  return (
    <div className="carousel">
      <button type="button" className="carousel__arrow carousel__arrow--prev" onClick={() => scrollBy(-1)} aria-label={`Прокрутить назад: ${label}`}>
        <Icon name="chevronLeft" />
      </button>
      <div className="carousel__track" ref={trackRef} role="group" aria-label={label}>
        {children}
      </div>
      <button type="button" className="carousel__arrow carousel__arrow--next" onClick={() => scrollBy(1)} aria-label={`Прокрутить вперёд: ${label}`}>
        <Icon name="chevronRight" />
      </button>
    </div>
  );
}