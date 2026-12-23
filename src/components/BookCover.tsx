import { useState } from 'react';
import type { Book } from '@/src/types/book';

interface BookCoverProps {
  book: Pick<Book, 'title' | 'author' | 'genre' | 'year' | 'coverUrl' | 'coverTone'>;
  className?: string;
}

const TONE_STYLES: Record<
  Book['coverTone'],
  { bg: string; border: string; title: string; meta: string; line: string }
> = {
  lapis: {
    bg: 'bg-[#1E3A5F]',
    border: 'border-[#2D4F7A]',
    title: 'text-[#F5F3EE]',
    meta: 'text-[#BFD0E4]',
    line: 'border-[#4D6E96]',
  },
  slate: {
    bg: 'bg-[#2C353D]',
    border: 'border-[#3E4954]',
    title: 'text-[#F4F3F0]',
    meta: 'text-[#BCC4CB]',
    line: 'border-[#57636E]',
  },
  forest: {
    bg: 'bg-[#243B32]',
    border: 'border-[#345247]',
    title: 'text-[#F3F5F2]',
    meta: 'text-[#B8CCC3]',
    line: 'border-[#4D6B5E]',
  },
  plum: {
    bg: 'bg-[#3C2D39]',
    border: 'border-[#513E4D]',
    title: 'text-[#F6F2F4]',
    meta: 'text-[#D0BFC9]',
    line: 'border-[#6D5567]',
  },
};

/**
 * Composant de couverture réutilisable.
 * Affiche l'image si présente (avec fallback automatique), sinon une couverture
 * éditoriale typographique inspirée des éditions reliées classiques.
 */
export function BookCover({ book, className = '' }: BookCoverProps) {
  const [imageError, setImageError] = useState(false);
  const showImage = Boolean(book.coverUrl) && !imageError;
  const tone = TONE_STYLES[book.coverTone] ?? TONE_STYLES.lapis;

  // Ajuste légèrement le recadrage des œuvres générées avec bordure sombre
  const imageScaleClass = book.coverUrl.includes('cover_starry_dune')
    ? 'scale-[1.24]'
    : book.coverUrl.includes('cover_coastal_minimal')
      ? 'scale-[1.14]'
      : book.coverUrl.includes('cover_modern_arches')
        ? 'scale-[1.18]'
        : '';

  if (showImage) {
    return (
      <div
        className={`relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-[#EBE8E1] dark:bg-[#23211E] border border-[#E4E0D8] dark:border-[#2E2C29] ${className}`}
      >
        <img
          src={book.coverUrl}
          alt={`Couverture du livre ${book.title}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageError(true)}
          className={`w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] ${imageScaleClass}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-sm ${tone.bg} border ${tone.border} p-5 flex flex-col justify-between ${className}`}
    >
      <div className={`border-b ${tone.line} pb-2 flex items-center justify-between gap-2`}>
        <span className={`text-[11px] tracking-wide truncate ${tone.meta}`}>
          {book.genre}
        </span>
        <span className={`text-[11px] tabular-nums shrink-0 ${tone.meta}`}>
          {book.year}
        </span>
      </div>

      <div className="my-auto py-4">
        <p className={`font-serif text-xl leading-snug font-medium line-clamp-4 ${tone.title}`}>
          {book.title}
        </p>
      </div>

      <div className={`border-t ${tone.line} pt-2.5`}>
        <p className={`text-xs truncate ${tone.meta}`}>{book.author}</p>
      </div>
    </div>
  );
}
