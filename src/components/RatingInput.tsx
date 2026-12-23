import { Star } from 'lucide-react';

interface RatingInputProps {
  value: number | null;
  onChange?: (rating: number) => void;
  readOnly?: boolean;
  size?: 'sm' | 'md';
}

/**
 * Composant réutilisable de notation (1 à 5 étoiles).
 * Communication enfant → parent via le callback onChange.
 */
export function RatingInput({
  value,
  onChange,
  readOnly = false,
  size = 'md',
}: RatingInputProps) {
  const iconClass = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';
  const current = value ?? 0;

  if (readOnly) {
    return (
      <div
        className="inline-flex items-center gap-0.5"
        aria-label={value ? `Note : ${value} sur 5` : 'Non noté'}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${
              star <= current
                ? 'fill-[#1E3A5F] text-[#1E3A5F] dark:fill-[#6B9BD2] dark:text-[#6B9BD2]'
                : 'text-[#D4CEC4] dark:text-[#3A3733]'
            }`}
            strokeWidth={1.5}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1" role="group" aria-label="Choisir une note de 1 à 5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange?.(star)}
          aria-label={`Noter ${star} sur 5`}
          aria-pressed={star <= current}
          className="p-1 rounded-sm cursor-pointer transition-transform duration-150 hover:scale-110"
        >
          <Star
            className={`${iconClass} ${
              star <= current
                ? 'fill-[#1E3A5F] text-[#1E3A5F] dark:fill-[#6B9BD2] dark:text-[#6B9BD2]'
                : 'text-[#C8C2B9] hover:text-[#1E3A5F] dark:text-[#4A4742] dark:hover:text-[#6B9BD2]'
            }`}
            strokeWidth={1.5}
          />
        </button>
      ))}
      {value !== null && (
        <span className="ml-2 text-xs text-[#666058] dark:text-[#A8A29A] tabular-nums">
          {value}/5
        </span>
      )}
    </div>
  );
}
