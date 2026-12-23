import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { FridgeItemCard } from '@/src/components/FridgeItemCard';
import { Modal } from '@/src/components/Modal';
import { RecipeCard } from '@/src/components/RecipeCard';
import { useFridge } from '@/src/context/FridgeContext';
import { getDaysUntilExpiry, type FridgeItem } from '@/src/types/fridge';

const HERO_IMAGE = '/src/assets/images/hero_fresh_kitchen_1798060584239.jpg';

export function HomePage() {
  const {
    items,
    matchedRecipes,
    stats,
    isLoading,
    error,
    resolveItem,
    deleteItem,
    refreshState,
  } = useFridge();

  const [itemToDelete, setItemToDelete] = useState<FridgeItem | null>(null);

  const urgentItems = useMemo(() => {
    return [...items]
      .sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate))
      .slice(0, 3);
  }, [items]);

  const topRecipes = useMemo(() => matchedRecipes.slice(0, 3), [matchedRecipes]);

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    await deleteItem(itemToDelete.id);
    setItemToDelete(null);
  };

  return (
    <div className="space-y-16 md:space-y-20">
      {/* Hero ultra-clair dès les 3 premières secondes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center py-2">
          <p className="text-xs tracking-widest uppercase text-[#1E4D3B] dark:text-[#6FB596] font-medium mb-4">
            Anti-gaspillage alimentaire
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.12] tracking-tight text-[#191C1A] dark:text-[#F1F4F0] mb-5">
            Cuisinez ce que vous avez avant de le jeter.
          </h1>
          <p className="text-base text-[#49504B] dark:text-[#B8C1BA] leading-relaxed max-w-xl mb-8">
            FrigoZéro suit les dates de péremption de vos aliments, vous propose
            des recettes faisables avec votre vrai frigo et mesure l’argent économisé.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/frigo">
              <Button variant="primary" size="lg">
                <span>Ouvrir mon frigo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/recettes">
              <Button variant="secondary" size="lg">
                Voir les recettes proposées
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-0 overflow-hidden rounded-sm border border-[#E2E6E1] dark:border-[#262C28] bg-[#EAECE9] dark:bg-[#1C211E]">
            <img
              src={HERO_IMAGE}
              alt="Légumes frais et bocaux en verre sur un plan de travail lumineux"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Explication en 3 étapes limpides */}
      <section
        aria-label="Comment ça fonctionne"
        className="grid grid-cols-1 md:grid-cols-3 gap-6 border-y border-[#E2E6E1] dark:border-[#262C28] py-8"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#1E4D3B] dark:text-[#6FB596]">
            01. Ajoutez vos aliments
          </p>
          <p className="text-sm text-[#49504B] dark:text-[#B8C1BA] leading-relaxed">
            Indiquez le produit, la quantité et sa date limite en quelques secondes.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#1E4D3B] dark:text-[#6FB596]">
            02. Repérez les urgences
          </p>
          <p className="text-sm text-[#49504B] dark:text-[#B8C1BA] leading-relaxed">
            Vos aliments sont triés automatiquement du plus urgent au plus frais.
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#1E4D3B] dark:text-[#6FB596]">
            03. Cuisinez malin
          </p>
          <p className="text-sm text-[#49504B] dark:text-[#B8C1BA] leading-relaxed">
            L’appli propose des recettes selon votre stock et ajoute les manquants aux courses.
          </p>
        </div>
      </section>

      {/* Chiffres clés */}
      <section
        aria-label="Indicateurs anti-gaspi"
        className="grid grid-cols-2 lg:grid-cols-4 gap-8"
      >
        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Aliments suivis
          </p>
          <p className="font-serif text-3xl font-medium tabular-nums">
            {stats.totalItems}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            À consommer vite (≤ 2 j)
          </p>
          <p className="font-serif text-3xl font-medium text-[#A04914] dark:text-[#F3A873] tabular-nums">
            {stats.urgentCount + stats.expiredCount}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Taux anti-gaspi
          </p>
          <p className="font-serif text-3xl font-medium text-[#1E4D3B] dark:text-[#6FB596] tabular-nums">
            {stats.antiWasteRate} %
          </p>
        </div>

        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Économies estimées
          </p>
          <p className="font-serif text-3xl font-medium tabular-nums">
            {stats.savedEur.toFixed(2)} €
          </p>
        </div>
      </section>

      {/* Aliments prioritaires */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
              Priorité de la semaine
            </p>
            <h2 className="font-serif text-3xl font-medium">
              À consommer en premier
            </h2>
          </div>
          <Link
            to="/frigo"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E4D3B] dark:text-[#6FB596] hover:underline whitespace-nowrap"
          >
            <span>Tout voir</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 rounded-md bg-[#EAECE9] dark:bg-[#1F2521] animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <EmptyState
            title="Chargement impossible"
            description={error}
            action={<Button onClick={() => void refreshState()}>Réessayer</Button>}
          />
        ) : urgentItems.length === 0 ? (
          <EmptyState
            title="Votre frigo est vide"
            description="Ajoutez vos premiers aliments pour suivre leurs dates limites."
            action={
              <Link to="/ajouter">
                <Button variant="primary">Ajouter un aliment</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {urgentItems.map((item) => (
              <FridgeItemCard
                key={item.id}
                item={item}
                compact
                onConsume={(id) => void resolveItem(id, 'saved')}
                onWaste={(id) => void resolveItem(id, 'wasted')}
                onRequestDelete={setItemToDelete}
              />
            ))}
          </div>
        )}
      </section>

      {/* Idées recettes selon le frigo */}
      {topRecipes.length > 0 && (
        <section className="space-y-6 pt-8 border-t border-[#E2E6E1] dark:border-[#262C28]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
                Calculé selon votre stock actuel
              </p>
              <h2 className="font-serif text-3xl font-medium">
                Recettes qui sauvent votre frigo
              </h2>
            </div>
            <Link
              to="/recettes"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E4D3B] dark:text-[#6FB596] hover:underline whitespace-nowrap"
            >
              <span>Toutes les recettes</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {topRecipes.map((match) => (
              <RecipeCard key={match.recipe.id} match={match} />
            ))}
          </div>
        </section>
      )}

      <Modal
        isOpen={Boolean(itemToDelete)}
        title="Retirer cet aliment ?"
        onClose={() => setItemToDelete(null)}
      >
        <p className="text-sm text-[#49504B] dark:text-[#B8C1BA] leading-relaxed mb-6">
          Voulez-vous vraiment supprimer <strong>{itemToDelete?.name}</strong> de votre
          inventaire sans l’ajouter au bilan ?
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setItemToDelete(null)}>
            Annuler
          </Button>
          <Button variant="danger" onClick={() => void handleConfirmDelete()}>
            Supprimer
          </Button>
        </div>
      </Modal>
    </div>
  );
}
