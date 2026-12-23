import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookCard } from '@/src/components/BookCard';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { useLibrary } from '@/src/context/LibraryContext';

export function FavoritesPage() {
  const { books, favorites, isFavorite, toggleFavorite } = useLibrary();

  const favoriteBooks = useMemo(
    () => books.filter((book) => favorites.includes(book.id)),
    [books, favorites],
  );

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 border-b border-[#E4E0D8] dark:border-[#2A2825] pb-6">
        <p className="text-xs text-[#666058] dark:text-[#A8A29A] tabular-nums">
          {favoriteBooks.length}{' '}
          {favoriteBooks.length > 1 ? 'ouvrages enregistrés' : 'ouvrage enregistré'}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1918] dark:text-[#F3F1ED]">
          Vos favoris
        </h1>
      </div>

      {favoriteBooks.length === 0 ? (
        <EmptyState
          title="Aucun favori pour le moment"
          description="Enregistrez vos livres marquants depuis le catalogue en cliquant sur l'icône de signet."
          action={
            <Link to="/catalogue">
              <Button variant="primary">Découvrir le catalogue</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {favoriteBooks.map((book) => (
            <BookCard
              key={book.id}
              book={book}
              isFavorite={isFavorite(book.id)}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
