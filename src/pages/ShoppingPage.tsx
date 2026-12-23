import { ArrowRight, Check, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { useFridge } from '@/src/context/FridgeContext';

export function ShoppingPage() {
  const {
    shoppingList,
    addShoppingItem,
    toggleShoppingItem,
    deleteShoppingItem,
    clearCheckedShopping,
  } = useFridge();

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');

  const checkedCount = shoppingList.filter((item) => item.checked).length;

  const handleAdd = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError('Indiquez un nom d’article (au moins 2 caractères).');
      return;
    }
    setError('');
    await addShoppingItem({
      name: name.trim(),
      quantity: quantity.trim() || '1 unité',
    });
    setName('');
    setQuantity('');
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E2E6E1] dark:border-[#262C28] pb-6">
        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Acheter uniquement ce qui manque
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium">
            Liste de courses
          </h1>
        </div>

        {checkedCount > 0 && (
          <Button variant="secondary" size="sm" onClick={() => void clearCheckedShopping()}>
            Retirer les {checkedCount} cochés
          </Button>
        )}
      </div>

      {/* Formulaire rapide d'ajout */}
      <form onSubmit={(e) => void handleAdd(e)} noValidate className="space-y-2">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="Ajouter un article (ex. Lait, Citrons)..."
            aria-label="Nom de l'article"
            className="flex-1 h-11 px-3.5 rounded-md text-sm bg-white dark:bg-[#191E1B] border border-[#D8DDD7] dark:border-[#2E3530] focus:border-[#1E4D3B] dark:focus:border-[#6FB596] focus:outline-none"
          />
          <input
            type="text"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="Quantité (ex. 2 pièces)"
            aria-label="Quantité souhaitée"
            className="sm:w-44 h-11 px-3.5 rounded-md text-sm bg-white dark:bg-[#191E1B] border border-[#D8DDD7] dark:border-[#2E3530] focus:border-[#1E4D3B] dark:focus:border-[#6FB596] focus:outline-none"
          />
          <Button type="submit" variant="primary" size="md">
            Ajouter
          </Button>
        </div>
        {error && (
          <p className="text-xs text-[#8F2430] dark:text-[#F28B95]">{error}</p>
        )}
      </form>

      {shoppingList.length === 0 ? (
        <EmptyState
          title="Votre liste est vide"
          description="Ajoutez un article ci-dessus ou ajoutez les ingrédients manquants directement depuis une recette."
          action={
            <Link to="/recettes">
              <Button variant="secondary">Explorer les recettes</Button>
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-[#E2E6E1] dark:divide-[#262C28]">
          {shoppingList.map((item) => (
            <li
              key={item.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <button
                type="button"
                onClick={() => void toggleShoppingItem(item.id)}
                className="flex items-start gap-3 text-left cursor-pointer group min-w-0"
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-sm border inline-flex items-center justify-center shrink-0 transition-colors ${
                    item.checked
                      ? 'bg-[#1E4D3B] border-[#1E4D3B] text-white dark:bg-[#6FB596] dark:border-[#6FB596] dark:text-[#121614]'
                      : 'border-[#C5CCC4] dark:border-[#3D4640] group-hover:border-[#1E4D3B]'
                  }`}
                >
                  {item.checked && <Check className="w-3.5 h-3.5" />}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-sm font-medium ${
                      item.checked
                        ? 'line-through text-[#7C847E]'
                        : 'text-[#191C1A] dark:text-[#F1F4F0]'
                    }`}
                  >
                    {item.name}
                  </p>
                  <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1]">
                    {item.quantity}
                    {item.addedFrom ? ` · pour ${item.addedFrom}` : ''}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-3 pl-8 sm:pl-0 shrink-0">
                <Link
                  to={`/ajouter?nom=${encodeURIComponent(item.name)}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E4D3B] dark:text-[#6FB596] hover:underline whitespace-nowrap"
                >
                  <span>Mettre au frigo</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => void deleteShoppingItem(item.id)}
                  aria-label={`Supprimer ${item.name}`}
                  className="p-1.5 rounded-sm text-[#5F6661] hover:text-[#8F2430] dark:text-[#9FA8A1] dark:hover:text-[#F28B95] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
