import { ArrowLeft, Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { RecipeVisual } from '@/src/components/RecipeVisual';
import { useFridge } from '@/src/context/FridgeContext';

export function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { matchedRecipes, shoppingList, addShoppingItem, cookRecipe } = useFridge();
  const [isCooking, setIsCooking] = useState(false);

  const match = matchedRecipes.find((entry) => entry.recipe.id === id);

  if (!match) {
    return (
      <EmptyState
        title="Recette introuvable"
        description="Cette recette n’existe pas ou n’a pas encore été chargée."
        action={
          <Link to="/recettes">
            <Button variant="primary">Retour aux recettes</Button>
          </Link>
        }
      />
    );
  }

  const { recipe, availableIngredients, missingIngredients, urgentMatches, matchPercent } =
    match;

  const handleCook = async () => {
    setIsCooking(true);
    try {
      await cookRecipe(recipe.id);
      navigate('/bilan');
    } finally {
      setIsCooking(false);
    }
  };

  const isAlreadyInShoppingList = (name: string) =>
    shoppingList.some(
      (item) => item.name.toLowerCase().includes(name.toLowerCase()),
    );

  return (
    <div className="space-y-10">
      <Link
        to="/recettes"
        className="inline-flex items-center gap-2 text-sm text-[#5F6661] hover:text-[#191C1A] dark:text-[#9FA8A1] dark:hover:text-[#F1F4F0]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Retour aux recettes</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-5 space-y-6">
          <RecipeVisual recipe={recipe} />

          <dl className="grid grid-cols-3 gap-4 pt-4 border-t border-[#E2E6E1] dark:border-[#262C28] text-sm">
            <div>
              <dt className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-0.5">Temps</dt>
              <dd className="tabular-nums font-medium">{recipe.prepMinutes} min</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-0.5">Portions</dt>
              <dd className="tabular-nums font-medium">{recipe.servings} pers.</dd>
            </div>
            <div>
              <dt className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-0.5">Match</dt>
              <dd className="tabular-nums font-medium text-[#1E4D3B] dark:text-[#6FB596]">
                {matchPercent} %
              </dd>
            </div>
          </dl>

          <Button
            variant="primary"
            size="lg"
            disabled={isCooking}
            onClick={() => void handleCook()}
            className="w-full"
          >
            {isCooking ? 'Enregistrement...' : 'Cuisiner cette recette'}
          </Button>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] leading-relaxed">
            En cliquant, les ingrédients correspondants dans votre frigo seront retirés
            et ajoutés comme « repas sauvé » dans votre bilan.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3 border-b border-[#E2E6E1] dark:border-[#262C28] pb-6">
            <h1 className="font-serif text-3xl sm:text-4xl font-medium leading-tight">
              {recipe.title}
            </h1>
            <p className="text-base text-[#49504B] dark:text-[#B8C1BA] leading-relaxed">
              {recipe.description}
            </p>
            {urgentMatches.length > 0 && (
              <p className="text-sm font-medium text-[#A04914] dark:text-[#F3A873]">
                Permet de sauver : {urgentMatches.map((i) => i.name).join(', ')}
              </p>
            )}
          </div>

          {/* Ingrédients : disponibles vs manquants */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl font-medium">Ingrédients</h2>
            <ul className="divide-y divide-[#E2E6E1] dark:divide-[#262C28]">
              {availableIngredients.map((ing) => (
                <li
                  key={ing}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <span className="inline-flex items-center gap-2.5 text-[#191C1A] dark:text-[#F1F4F0]">
                    <Check
                      className="w-4 h-4 text-[#1E4D3B] dark:text-[#6FB596]"
                      aria-hidden="true"
                    />
                    <span>{ing}</span>
                  </span>
                  <span className="text-xs font-medium text-[#1E4D3B] dark:text-[#6FB596]">
                    Dans le frigo
                  </span>
                </li>
              ))}

              {missingIngredients.map((ing) => {
                const alreadyAdded = isAlreadyInShoppingList(ing);
                return (
                  <li
                    key={ing}
                    className="py-3 flex items-center justify-between gap-4 text-sm"
                  >
                    <span className="text-[#5F6661] dark:text-[#9FA8A1]">{ing}</span>
                    {alreadyAdded ? (
                      <span className="text-xs text-[#5F6661] dark:text-[#9FA8A1]">
                        Déjà sur la liste
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          void addShoppingItem({
                            name: ing,
                            addedFrom: recipe.title,
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#1E4D3B] dark:text-[#6FB596] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Ajouter aux courses</span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Étapes */}
          <section className="space-y-4 pt-6 border-t border-[#E2E6E1] dark:border-[#262C28]">
            <h2 className="font-serif text-2xl font-medium">Préparation</h2>
            <ol className="space-y-4">
              {recipe.steps.map((step, idx) => (
                <li key={idx} className="grid grid-cols-12 gap-4 text-sm leading-relaxed">
                  <span className="col-span-1 font-serif text-lg font-medium text-[#1E4D3B] dark:text-[#6FB596] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="col-span-11 text-[#353C37] dark:text-[#CBD2CC] pt-0.5">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
