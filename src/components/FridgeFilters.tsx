import { RotateCcw, Search } from 'lucide-react';
import type { RefObject } from 'react';
import {
  FOOD_CATEGORIES,
  STORAGE_ZONES,
  type UrgencyLevel,
} from '@/src/types/fridge';

export type UrgencyFilter = 'all' | UrgencyLevel;
export type FridgeSortOption = 'expiry' | 'name' | 'price';

interface FridgeFiltersProps {
  searchQuery: string;
  selectedUrgency: UrgencyFilter;
  selectedCategory: string;
  selectedZone: string;
  sortBy: FridgeSortOption;
  resultsCount: number;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onSearchChange: (value: string) => void;
  onUrgencyChange: (value: UrgencyFilter) => void;
  onCategoryChange: (value: string) => void;
  onZoneChange: (value: string) => void;
  onSortChange: (value: FridgeSortOption) => void;
  onReset: () => void;
}

const URGENCY_TABS: Array<{ value: UrgencyFilter; label: string }> = [
  { value: 'all', label: 'Tous' },
  { value: 'expired', label: 'Expirés' },
  { value: 'urgent', label: 'Urgents (≤ 2 j)' },
  { value: 'soon', label: 'Bientôt (3–5 j)' },
  { value: 'ok', label: 'Frais (> 5 j)' },
];

export function FridgeFilters({
  searchQuery,
  selectedUrgency,
  selectedCategory,
  selectedZone,
  sortBy,
  resultsCount,
  searchInputRef,
  onSearchChange,
  onUrgencyChange,
  onCategoryChange,
  onZoneChange,
  onSortChange,
  onReset,
}: FridgeFiltersProps) {
  const hasFilters =
    searchQuery.trim() !== '' ||
    selectedUrgency !== 'all' ||
    selectedCategory !== 'all' ||
    selectedZone !== 'all' ||
    sortBy !== 'expiry';

  const selectClass =
    'h-10 px-3 rounded-md text-sm bg-white dark:bg-[#191E1B] border border-[#D8DDD7] dark:border-[#2E3530] text-[#191C1A] dark:text-[#F1F4F0] focus:border-[#1E4D3B] dark:focus:border-[#6FB596] focus:outline-none cursor-pointer';

  return (
    <section
      aria-label="Filtres du frigo"
      className="space-y-4 pb-6 border-b border-[#E2E6E1] dark:border-[#262C28]"
    >
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7C847E] pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Rechercher un aliment (ex. tomates, œufs, yaourt)..."
            aria-label="Rechercher un aliment"
            className="w-full h-10 pl-10 pr-4 rounded-md text-sm bg-white dark:bg-[#191E1B] border border-[#D8DDD7] dark:border-[#2E3530] text-[#191C1A] dark:text-[#F1F4F0] placeholder:text-[#7C847E] focus:border-[#1E4D3B] dark:focus:border-[#6FB596] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Filtrer par catégorie"
            className={selectClass}
          >
            <option value="all">Toutes catégories</option>
            {FOOD_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={selectedZone}
            onChange={(e) => onZoneChange(e.target.value)}
            aria-label="Filtrer par zone de stockage"
            className={selectClass}
          >
            <option value="all">Toutes zones</option>
            {STORAGE_ZONES.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as FridgeSortOption)}
            aria-label="Trier les aliments"
            className={`${selectClass} col-span-2 sm:col-span-1`}
          >
            <option value="expiry">Urgence (date proche)</option>
            <option value="name">Nom (A–Z)</option>
            <option value="price">Prix décroissant</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filtrer par urgence"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#ECF0EB] dark:bg-[#1E2420] w-fit"
        >
          {URGENCY_TABS.map((tab) => {
            const active = selectedUrgency === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => onUrgencyChange(tab.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#191C1A] shadow-xs dark:bg-[#2F3732] dark:text-[#F1F4F0]'
                    : 'text-[#5F6661] hover:text-[#191C1A] dark:text-[#9FA8A1] dark:hover:text-[#F1F4F0]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-xs text-[#5F6661] dark:text-[#9FA8A1] tabular-nums">
          <span>
            {resultsCount} {resultsCount > 1 ? 'aliments' : 'aliment'}
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 text-[#1E4D3B] dark:text-[#6FB596] hover:underline cursor-pointer whitespace-nowrap"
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
