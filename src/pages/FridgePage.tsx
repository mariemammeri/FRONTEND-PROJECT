import { Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import {
  FridgeFilters,
  type FridgeSortOption,
  type UrgencyFilter,
} from '@/src/components/FridgeFilters';
import { FridgeItemCard } from '@/src/components/FridgeItemCard';
import { Modal } from '@/src/components/Modal';
import { useFridge } from '@/src/context/FridgeContext';
import { useDebounce } from '@/src/hooks/useDebounce';
import {
  getDaysUntilExpiry,
  getUrgencyLevel,
  type FridgeItem,
} from '@/src/types/fridge';

export function FridgePage() {
  const { items, isLoading, error, resolveItem, deleteItem, refreshState } =
    useFridge();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialUrgency = (searchParams.get('urgence') as UrgencyFilter) || 'all';
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUrgency, setSelectedUrgency] = useState<UrgencyFilter>(
    ['all', 'expired', 'urgent', 'soon', 'ok'].includes(initialUrgency)
      ? initialUrgency
      : 'all',
  );
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedZone, setSelectedZone] = useState('all');
  const [sortBy, setSortBy] = useState<FridgeSortOption>('expiry');
  const [itemToDelete, setItemToDelete] = useState<FridgeItem | null>(null);

  // useRef : focus automatique via raccourci "/"
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  // Custom hook useDebounce
  const debouncedQuery = useDebounce(searchQuery, 200);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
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
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleUrgencyChange = (value: UrgencyFilter) => {
    setSelectedUrgency(value);
    if (value === 'all') searchParams.delete('urgence');
    else searchParams.set('urgence', value);
    setSearchParams(searchParams, { replace: true });
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedUrgency('all');
    setSelectedCategory('all');
    setSelectedZone('all');
    setSortBy('expiry');
    setSearchParams({}, { replace: true });
  };

  const filteredItems = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      const okUrgency =
        selectedUrgency === 'all' || getUrgencyLevel(item.expiryDate) === selectedUrgency;
      const okCategory =
        selectedCategory === 'all' || item.category === selectedCategory;
      const okZone = selectedZone === 'all' || item.zone === selectedZone;
      const okSearch =
        q === '' ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.zone.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q);
      return okUrgency && okCategory && okZone && okSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'fr');
      if (sortBy === 'price') return b.estimatedPrice - a.estimatedPrice;
      return getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate);
    });
  }, [items, debouncedQuery, selectedUrgency, selectedCategory, selectedZone, sortBy]);

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    await deleteItem(itemToDelete.id);
    setItemToDelete(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Inventaire & dates limites
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium">
            Mon frigo
          </h1>
        </div>

        <Link to="/ajouter" className="w-fit">
          <Button variant="primary" size="md">
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Ajouter un aliment</span>
          </Button>
        </Link>
      </div>

      <FridgeFilters
        searchQuery={searchQuery}
        selectedUrgency={selectedUrgency}
        selectedCategory={selectedCategory}
        selectedZone={selectedZone}
        sortBy={sortBy}
        resultsCount={filteredItems.length}
        searchInputRef={searchInputRef}
        onSearchChange={setSearchQuery}
        onUrgencyChange={handleUrgencyChange}
        onCategoryChange={setSelectedCategory}
        onZoneChange={setSelectedZone}
        onSortChange={setSortBy}
        onReset={handleReset}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-52 rounded-md bg-[#EAECE9] dark:bg-[#1F2521] animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          title="Erreur de chargement"
          description={error}
          action={<Button onClick={() => void refreshState()}>Réessayer</Button>}
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          title="Aucun aliment trouvé"
          description="Modifiez vos filtres ou ajoutez un nouvel aliment à votre inventaire."
          action={
            <Button variant="secondary" onClick={handleReset}>
              Réinitialiser les filtres
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <FridgeItemCard
              key={item.id}
              item={item}
              onConsume={(id) => void resolveItem(id, 'saved')}
              onWaste={(id) => void resolveItem(id, 'wasted')}
              onRequestDelete={setItemToDelete}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(itemToDelete)}
        title="Retirer cet aliment ?"
        onClose={() => setItemToDelete(null)}
      >
        <p className="text-sm text-[#49504B] dark:text-[#B8C1BA] leading-relaxed mb-6">
          Voulez-vous supprimer <strong>{itemToDelete?.name}</strong> sans le compter
          dans le bilan anti-gaspi ?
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
