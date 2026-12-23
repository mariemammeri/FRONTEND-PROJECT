import { Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookCard } from '@/src/components/BookCard';
import {
  BookFilters,
  type SortOption,
  type StatusFilter,
} from '@/src/components/BookFilters';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { useLibrary } from '@/src/context/LibraryContext';
import { useDebounce } from '@/src/hooks/useDebounce';

export function LibraryPage() {
  const { books, isLoading, error, isFavorite, toggleFavorite, refreshBooks } =
    useLibrary();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialStatus = (searchParams.get('statut') as StatusFilter) || 'all';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>(
    ['all', 'to-read', 'reading', 'read'].includes(initialStatus)
      ? initialStatus
      : 'all',
  );
  const [selectedGenre, setSelectedGenre] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  // useRef : focus automatique sur la recherche via la touche "/"
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Custom hook useDebounce : lisse le filtrage pendant la saisie
  const debouncedSearch = useDebounce(searchQuery, 200);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleStatusChange = (status: StatusFilter) => {
    setSelectedStatus(status);
    if (status === 'all') {
      searchParams.delete('statut');
    } else {
      searchParams.set('statut', status);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatus('all');
    setSelectedGenre('all');
    setSortBy('recent');
    setSearchParams({}, { replace: true });
  };

  // Liste unique des genres calculée avec useMemo
  const availableGenres = useMemo(() => {
    const unique = new Set(books.map((book) => book.genre));
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [books]);

  // Filtrage et tri mémorisés avec useMemo
  const filteredBooks = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const matches = books.filter((book) => {
      const matchesStatus =
        selectedStatus === 'all' || book.status === selectedStatus;
      const matchesGenre =
        selectedGenre === 'all' || book.genre === selectedGenre;
      const matchesQuery =
        query === '' ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.genre.toLowerCase().includes(query) ||
        book.summary.toLowerCase().includes(query);

      return matchesStatus && matchesGenre && matchesQuery;
    });

    return [...matches].sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title, 'fr');
        case 'year':
          return b.year - a.year;
        case 'rating':
          return (b.rating ?? 0) - (a.rating ?? 0);
        case 'recent':
        default:
          return b.addedAt.localeCompare(a.addedAt);
      }
    });
  }, [books, debouncedSearch, selectedStatus, selectedGenre, sortBy]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1.5">
            Catalogue complet
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1918] dark:text-[#F3F1ED]">
            Ma bibliothèque
          </h1>
        </div>

        <Link to="/ajouter" className="w-fit">
          <Button variant="primary" size="md">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Ajouter un livre</span>
          </Button>
        </Link>
      </div>

      {/* Communication Parent ↔ Enfant via props & callbacks */}
      <BookFilters
        searchQuery={searchQuery}
        selectedStatus={selectedStatus}
        selectedGenre={selectedGenre}
        sortBy={sortBy}
        genres={availableGenres}
        resultsCount={filteredBooks.length}
        searchInputRef={searchInputRef}
        onSearchChange={setSearchQuery}
        onStatusChange={handleStatusChange}
        onGenreChange={setSelectedGenre}
        onSortChange={setSortBy}
        onReset={handleResetFilters}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
            <div key={item} className="space-y-3 animate-pulse">
              <div className="aspect-[3/4] w-full rounded-sm bg-[#EAE6DE] dark:bg-[#23211E]" />
              <div className="h-3 w-20 bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
              <div className="h-5 w-3/4 bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <EmptyState
          title="Erreur de chargement"
          description={error}
          action={
            <Button onClick={() => void refreshBooks()}>Réessayer</Button>
          }
        />
      ) : filteredBooks.length === 0 ? (
        <EmptyState
          title="Aucun ouvrage ne correspond"
          description="Essayez de modifier votre recherche ou de réinitialiser les filtres pour afficher toute la collection."
          action={
            <Button variant="secondary" onClick={handleResetFilters}>
              Réinitialiser les filtres
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {filteredBooks.map((book) => (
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
