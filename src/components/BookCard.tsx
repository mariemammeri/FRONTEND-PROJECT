import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BookCover } from '@/src/components/BookCover';
import { RatingInput } from '@/src/components/RatingInput';
import { BOOK_STATUS_LABELS, type Book } from '@/src/types/book';

interface BookCardProps {
  book: Book;
  isFavorite: boolean;
  onToggleFavorite: (bookId: string) => void;
}

/**
 * Carte livre réutilisable :
 * - Reçoit ses données du parent (book, isFavorite)
 * - Remonte les actions utilisateur au parent (onToggleFavorite)
 */
export function BookCard({ book, isFavorite, onToggleFavorite }: BookCardProps) {
  return (
    <article className="group flex flex-col h-full">
      <div className="relative mb-3.5">
        <Link to={`/livres/${book.id}`} className="block overflow-hidden rounded-sm">
          <BookCover book={book} />
        </Link>

        <button
          type="button"
          onClick={() => onToggleFavorite(book.id)}
          aria-label={
            isFavorite
              ? `Retirer ${book.title} des favoris`
              : `Ajouter ${book.title} aux favoris`
          }
          aria-pressed={isFavorite}
          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full inline-flex items-center justify-center transition-colors duration-150 cursor-pointer border ${
            isFavorite
              ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] dark:bg-[#6B9BD2] dark:text-[#141413] dark:border-[#6B9BD2]'
              : 'bg-[#F9F8F6]/90 text-[#1A1918] border-[#E4E0D8] hover:border-[#1E3A5F] dark:bg-[#141413]/85 dark:text-[#F3F1ED] dark:border-[#3A3733]'
          }`}
        >
          <Bookmark
            className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {/* Métadonnées sobres sans pilules */}
      <div className="flex items-center gap-1.5 text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
        <span className="truncate">{book.genre}</span>
        <span aria-hidden="true">·</span>
        <span>{BOOK_STATUS_LABELS[book.status]}</span>
      </div>

      <h3 className="font-serif text-lg font-medium leading-snug text-[#1A1918] dark:text-[#F3F1ED] mb-0.5">
        <Link
          to={`/livres/${book.id}`}
          className="hover:text-[#1E3A5F] dark:hover:text-[#6B9BD2] transition-colors line-clamp-2"
        >
          {book.title}
        </Link>
      </h3>

      <p className="text-sm text-[#666058] dark:text-[#A8A29A] truncate mb-2">
        {book.author}
      </p>

      <div className="mt-auto pt-2 border-t border-[#ECE9E2] dark:border-[#24221F] flex items-center justify-between gap-2 text-xs text-[#666058] dark:text-[#A8A29A] tabular-nums">
        <span>
          {book.year} · {book.pages} p.
        </span>
        {book.rating !== null ? (
          <RatingInput value={book.rating} readOnly size="sm" />
        ) : (
          <span>Non noté</span>
        )}
      </div>
    </article>
  );
}
