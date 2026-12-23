import { useMemo, useState } from 'react';
import { EmptyState } from '@/src/components/EmptyState';
import { RecipeCard } from '@/src/components/RecipeCard';
import { useFridge } from '@/src/context/FridgeContext';

type RecipeFilter = 'all' | 'ready' | 'urgent' | 'quick';

const FILTER_TABS: Array<{ value: RecipeFilter; label: string }> = [
  { value: 'all', label: 'Toutes' },
  { value: 'ready', label: 'Presque prêtes (≥ 75 %)' },
  { value: 'urgent', label: 'Sauvent un urgent' },
  { value: 'quick', label: 'Rapides (≤ 20 min)' },
];

export function RecipesPage() {
  const { matchedRecipes, isLoading } = useFridge();
  const [filter, setFilter] = useState<RecipeFilter>('all');

  const visibleRecipes = useMemo(() => {
    return matchedRecipes.filter((entry) => {
      if (filter === 'ready') return entry.matchPercent >= 75;
      if (filter === 'urgent') return entry.urgentMatches.length > 0;
      if (filter === 'quick') return entry.recipe.prepMinutes <= 20;
      return true;
    });
  }, [matchedRecipes, filter]);

  return (
    <div className="space-y-8">
      <div className="space-y-2 border-b border-[#E2E6E1] dark:border-[#262C28] pb-6">
        <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1]">
          Suggestions calculées selon votre frigo
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium">
          Recettes anti-gaspi
        </h1>
        <p className="text-sm text-[#49504B] dark:text-[#B8C1BA] max-w-2xl">
          Les recettes qui utilisent vos aliments les plus urgents apparaissent en premier.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filtrer les recettes"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-[#ECF0EB] dark:bg-[#1E2420]"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#191C1A] shadow-xs dark:bg-[#2F3732] dark:text-[#F1F4F0]'
                    : 'text-[#5F6661] hover:text-[#191C1A] dark:text-[#9FA8A1]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-[#5F6661] dark:text-[#9FA8A1] tabular-nums">
          {visibleRecipes.length} {visibleRecipes.length > 1 ? 'recettes' : 'recette'}
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-sm bg-[#EAECE9] dark:bg-[#1F2521] animate-pulse" />
          ))}
        </div>
      ) : visibleRecipes.length === 0 ? (
        <EmptyState
          title="Aucune recette pour ce filtre"
          description="Essayez un autre filtre ou ajoutez de nouveaux aliments dans votre frigo."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {visibleRecipes.map((match) => (
            <RecipeCard key={match.recipe.id} match={match} />
          ))}
        </div>
      )}
    </div>
  );
}
