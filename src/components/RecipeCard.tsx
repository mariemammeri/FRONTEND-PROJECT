import { Link } from 'react-router-dom';
import { RecipeVisual } from '@/src/components/RecipeVisual';
import type { RecipeMatch } from '@/src/context/FridgeContext';

interface RecipeCardProps {
  match: RecipeMatch;
}

export function RecipeCard({ match }: RecipeCardProps) {
  const { recipe, availableIngredients, urgentMatches, matchPercent } = match;
  const total = recipe.ingredients.length;

  return (
    <article className="group flex flex-col h-full">
      <Link to={`/recettes/${recipe.id}`} className="block mb-3.5 overflow-hidden rounded-sm">
        <RecipeVisual recipe={recipe} />
      </Link>

      <div className="flex items-center gap-1.5 text-xs text-[#5F6661] dark:text-[#9FA8A1] tabular-nums mb-1">
        <span>{recipe.prepMinutes} min</span>
        <span aria-hidden="true">·</span>
        <span>{recipe.servings} pers.</span>
        {recipe.vegetarian && (
          <>
            <span aria-hidden="true">·</span>
            <span>Végétarien</span>
          </>
        )}
      </div>

      <h3 className="font-serif text-lg font-medium leading-snug text-[#191C1A] dark:text-[#F1F4F0] mb-1.5">
        <Link
          to={`/recettes/${recipe.id}`}
          className="hover:text-[#1E4D3B] dark:hover:text-[#6FB596] transition-colors line-clamp-2"
        >
          {recipe.title}
        </Link>
      </h3>

      {urgentMatches.length > 0 && (
        <p className="text-xs font-medium text-[#A04914] dark:text-[#F3A873] mb-3">
          Sauve : {urgentMatches.map((i) => i.name).join(', ')}
        </p>
      )}

      {/* Compatibilité avec le frigo actuel */}
      <div className="mt-auto pt-2.5 border-t border-[#ECEFEA] dark:border-[#242B26] space-y-1.5">
        <div className="flex items-center justify-between text-xs tabular-nums">
          <span className="text-[#5F6661] dark:text-[#9FA8A1]">
            {availableIngredients.length} / {total} ingrédients disponibles
          </span>
          <span className="font-medium text-[#1E4D3B] dark:text-[#6FB596]">
            {matchPercent}%
          </span>
        </div>
        <div className="h-1 w-full bg-[#ECEFEA] dark:bg-[#252C27] overflow-hidden rounded-full">
          <div
            className="h-full bg-[#1E4D3B] dark:bg-[#6FB596]"
            style={{ width: `${matchPercent}%` }}
          />
        </div>
      </div>
    </article>
  );
}
