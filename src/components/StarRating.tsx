import { Star } from 'lucide-react';

interface StarRatingProps {
  rating?: number;
  onChange?: (nextRating: number | undefined) => void;
  size?: 'sm' | 'md';
}

export function StarRating({ rating, onChange, size = 'sm' }: StarRatingProps) {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5';
  const current = rating ?? 0;

  return (
    <div className="inline-flex items-center gap-0.5" role={onChange ? 'radiogroup' : undefined} aria-label="Book rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= current;
        if (!onChange) {
          return (
            <Star
              key={star}
              className={`${iconClass} ${
                filled
                  ? 'fill-[#DDA853] text-[#C89138] dark:fill-[#E2B364] dark:text-[#E2B364]'
                  : 'text-[var(--paper-border)]'
              }`}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star === rating ? undefined : star)}
            aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
            className="rounded p-0.5 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pastel-butter-accent)]"
          >
            <Star
              className={`${iconClass} transition-colors ${
                filled
                  ? 'fill-[#DDA853] text-[#C89138] dark:fill-[#E2B364] dark:text-[#E2B364]'
                  : 'text-[var(--paper-border)] hover:text-[#DDA853]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
