import { RotateCcw, Search } from 'lucide-react';
import type { RefObject } from 'react';
import { BOOK_STATUS_LABELS, type BookStatus } from '@/src/types/book';

export type StatusFilter = 'all' | BookStatus;
export type SortOption = 'recent' | 'title' | 'year' | 'rating';

interface BookFiltersProps {
  searchQuery: string;
  selectedStatus: StatusFilter;
  selectedGenre: string;
  sortBy: SortOption;
  genres: string[];
  resultsCount: number;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: StatusFilter) => void;
  onGenreChange: (genre: string) => void;
  onSortChange: (sort: SortOption) => void;
  onReset: () => void;
}

const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'Tous' },
  { value: 'reading', label: BOOK_STATUS_LABELS.reading },
  { value: 'to-read', label: BOOK_STATUS_LABELS['to-read'] },
  { value: 'read', label: BOOK_STATUS_LABELS.read },
];

/**
 * Barre de filtres et recherche démontrant la communication bidirectionnelle :
 * - Parent → Enfant : valeurs actuelles des filtres et genres via props
 * - Enfant → Parent : callbacks (onSearchChange, onStatusChange, etc.)
 * Utilise aussi une référence (useRef) passée par le parent pour le focus clavier.
 */
export function BookFilters({
  searchQuery,
  selectedStatus,
  selectedGenre,
  sortBy,
  genres,
  resultsCount,
  searchInputRef,
  onSearchChange,
  onStatusChange,
  onGenreChange,
  onSortChange,
  onReset,
}: BookFiltersProps) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedStatus !== 'all' ||
    selectedGenre !== 'all' ||
    sortBy !== 'recent';

  return (
    <section
      aria-label="Filtres du catalogue"
      className="space-y-5 pb-6 border-b border-[#E4E0D8] dark:border-[#2A2825]"
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        {/* Champ de recherche avec ref */}
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C857B] dark:text-[#7D776F] pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Rechercher un titre, un auteur ou un mot-clé..."
            aria-label="Rechercher dans la bibliothèque"
            className="w-full h-11 pl-10 pr-4 rounded-md text-sm bg-white dark:bg-[#1D1C1A] border border-[#DDD8CE] dark:border-[#32302C] text-[#1A1918] dark:text-[#F3F1ED] placeholder:text-[#8C857B] dark:placeholder:text-[#7D776F] focus:border-[#1E3A5F] dark:focus:border-[#6B9BD2] focus:outline-none transition-colors"
          />
        </div>

        {/* Sélecteurs Genre & Tri */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <select
            value={selectedGenre}
            onChange={(e) => onGenreChange(e.target.value)}
            aria-label="Filtrer par genre"
            className="h-11 px-3.5 rounded-md text-sm bg-white dark:bg-[#1D1C1A] border border-[#DDD8CE] dark:border-[#32302C] text-[#1A1918] dark:text-[#F3F1ED] focus:border-[#1E3A5F] dark:focus:border-[#6B9BD2] focus:outline-none cursor-pointer"
          >
            <option value="all">Tous les genres</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Trier les livres"
            className="h-11 px-3.5 rounded-md text-sm bg-white dark:bg-[#1D1C1A] border border-[#DDD8CE] dark:border-[#32302C] text-[#1A1918] dark:text-[#F3F1ED] focus:border-[#1E3A5F] dark:focus:border-[#6B9BD2] focus:outline-none cursor-pointer"
          >
            <option value="recent">Ajouts récents</option>
            <option value="title">Titre (A–Z)</option>
            <option value="year">Année (récent → ancien)</option>
            <option value="rating">Meilleure note</option>
          </select>
        </div>
      </div>

      {/* Onglets interactifs de statut + compteur sobre */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filtrer par statut de lecture"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#EFECE6] dark:bg-[#1F1E1B] w-fit"
        >
          {STATUS_OPTIONS.map((option) => {
            const isActive = selectedStatus === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() => onStatusChange(option.value)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#1A1918] shadow-xs dark:bg-[#312F2B] dark:text-[#F3F1ED]'
                    : 'text-[#666058] hover:text-[#1A1918] dark:text-[#A8A29A] dark:hover:text-[#F3F1ED]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-xs text-[#666058] dark:text-[#A8A29A] tabular-nums">
          <span>
            {resultsCount} {resultsCount > 1 ? 'ouvrages affichés' : 'ouvrage affiché'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-[#1E3A5F] dark:text-[#6B9BD2] hover:underline cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Réinitialiser</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
