import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useLocalStorage } from '@/src/hooks/useLocalStorage';
import { fridgeService } from '@/src/services/fridgeService';
import {
  doesIngredientMatchItem,
  getUrgencyLevel,
  type FridgeItem,
  type FridgeItemFormData,
  type ImpactAction,
  type ImpactLogEntry,
  type Recipe,
  type ShoppingItem,
} from '@/src/types/fridge';

export type ThemeMode = 'light' | 'dark';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'error';
}

export interface RecipeMatch {
  recipe: Recipe;
  availableIngredients: string[];
  missingIngredients: string[];
  urgentMatches: FridgeItem[];
  matchPercent: number;
}

export interface FridgeStats {
  totalItems: number;
  urgentCount: number;
  soonCount: number;
  expiredCount: number;
  savedCount: number;
  cookedCount: number;
  wastedCount: number;
  savedEur: number;
  wastedEur: number;
  antiWasteRate: number;
  categoryBreakdown: Array<{ category: string; count: number; percentage: number }>;
}

interface FridgeContextValue {
  items: FridgeItem[];
  recipes: Recipe[];
  matchedRecipes: RecipeMatch[];
  shoppingList: ShoppingItem[];
  impactLog: ImpactLogEntry[];
  stats: FridgeStats;
  isLoading: boolean;
  error: string | null;
  theme: ThemeMode;
  toast: ToastMessage | null;
  toggleTheme: () => void;
  refreshState: () => Promise<void>;
  addItem: (data: FridgeItemFormData) => Promise<FridgeItem>;
  updateItem: (id: string, data: FridgeItemFormData | Partial<FridgeItem>) => Promise<FridgeItem>;
  deleteItem: (id: string) => Promise<void>;
  resolveItem: (id: string, action: Exclude<ImpactAction, 'cooked'>) => Promise<void>;
  cookRecipe: (id: string) => Promise<{ consumedCount: number; savedValueEur: number }>;
  addShoppingItem: (payload: { name: string; quantity?: string; addedFrom?: string }) => Promise<void>;
  toggleShoppingItem: (id: string) => Promise<void>;
  deleteShoppingItem: (id: string) => Promise<void>;
  clearCheckedShopping: () => Promise<void>;
  dismissToast: () => void;
}

const FridgeContext = createContext<FridgeContextValue | undefined>(undefined);

export function FridgeProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FridgeItem[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [shoppingList, setShoppingList] = useState<ShoppingItem[]>([]);
  const [impactLog, setImpactLog] = useState<ImpactLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Persistance du thème clair/sombre via notre custom hook useLocalStorage
  const [theme, setTheme] = useLocalStorage<ThemeMode>('frigozero_theme', 'light');

  const showToast = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  const refreshState = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fridgeService.getState();
      setItems(data.items);
      setRecipes(data.recipes);
      setShoppingList(data.shoppingList);
      setImpactLog(data.impactLog);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible de charger votre frigo depuis le serveur.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshState();
  }, [refreshState]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, [setTheme]);

  const addItem = useCallback(
    async (data: FridgeItemFormData) => {
      const created = await fridgeService.createItem(data);
      setItems((prev) => [created, ...prev]);
      showToast(`« ${created.name} » ajouté au frigo.`);
      return created;
    },
    [showToast],
  );

  const updateItem = useCallback(
    async (id: string, data: FridgeItemFormData | Partial<FridgeItem>) => {
      const updated = await fridgeService.updateItem(id, data);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      showToast(`« ${updated.name} » mis à jour.`);
      return updated;
    },
    [showToast],
  );

  const deleteItem = useCallback(
    async (id: string) => {
      const target = items.find((item) => item.id === id);
      await fridgeService.deleteItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      showToast(target ? `« ${target.name} » retiré.` : 'Aliment retiré.');
    },
    [items, showToast],
  );

  const resolveItem = useCallback(
    async (id: string, action: Exclude<ImpactAction, 'cooked'>) => {
      const target = items.find((item) => item.id === id);
      const next = await fridgeService.resolveItem(id, action);
      setItems(next.items);
      setImpactLog(next.impactLog);
      if (action === 'saved') {
        showToast(
          target
            ? `Bravo, « ${target.name} » a été consommé à temps.`
            : 'Aliment marqué comme consommé.',
        );
      } else {
        showToast(
          target ? `« ${target.name} » ajouté au bilan gaspillage.` : 'Aliment marqué jeté.',
          'error',
        );
      }
    },
    [items, showToast],
  );

  const cookRecipe = useCallback(
    async (id: string) => {
      const res = await fridgeService.cookRecipe(id);
      setItems(res.state.items);
      setImpactLog(res.state.impactLog);
      showToast(
        res.consumedCount > 0
          ? `Recette cuisinée : ${res.consumedCount} ingrédient(s) sauvé(s) (${res.savedValueEur.toFixed(2)} €).`
          : 'Recette enregistrée dans votre bilan.',
      );
      return {
        consumedCount: res.consumedCount,
        savedValueEur: res.savedValueEur,
      };
    },
    [showToast],
  );

  const addShoppingItem = useCallback(
    async (payload: { name: string; quantity?: string; addedFrom?: string }) => {
      const created = await fridgeService.addShoppingItem(payload);
      setShoppingList((prev) => [created, ...prev]);
      showToast(`« ${created.name} » ajouté à la liste de courses.`);
    },
    [showToast],
  );

  const toggleShoppingItem = useCallback(
    async (id: string) => {
      const target = shoppingList.find((item) => item.id === id);
      if (!target) return;
      const updated = await fridgeService.updateShoppingItem(id, {
        checked: !target.checked,
      });
      setShoppingList((prev) => prev.map((item) => (item.id === id ? updated : item)));
    },
    [shoppingList],
  );

  const deleteShoppingItem = useCallback(
    async (id: string) => {
      await fridgeService.deleteShoppingItem(id);
      setShoppingList((prev) => prev.filter((item) => item.id !== id));
    },
    [],
  );

  const clearCheckedShopping = useCallback(async () => {
    const next = await fridgeService.clearCheckedShopping();
    setShoppingList(next);
    showToast('Articles cochés supprimés.');
  }, [showToast]);

  // Matching dynamique entre recettes et contenu réel du frigo (useMemo)
  const matchedRecipes = useMemo<RecipeMatch[]>(() => {
    return recipes
      .map((recipe) => {
        const availableIngredients: string[] = [];
        const missingIngredients: string[] = [];
        const urgentMatches: FridgeItem[] = [];
        const seenUrgentIds = new Set<string>();

        recipe.ingredients.forEach((ingredient) => {
          const matchingItems = items.filter((item) =>
            doesIngredientMatchItem(ingredient, item.name),
          );
          if (matchingItems.length > 0) {
            availableIngredients.push(ingredient);
            matchingItems.forEach((it) => {
              const level = getUrgencyLevel(it.expiryDate);
              if ((level === 'urgent' || level === 'expired') && !seenUrgentIds.has(it.id)) {
                seenUrgentIds.add(it.id);
                urgentMatches.push(it);
              }
            });
          } else {
            missingIngredients.push(ingredient);
          }
        });

        const matchPercent =
          recipe.ingredients.length > 0
            ? Math.round((availableIngredients.length / recipe.ingredients.length) * 100)
            : 0;

        return {
          recipe,
          availableIngredients,
          missingIngredients,
          urgentMatches,
          matchPercent,
        };
      })
      .sort((a, b) => {
        if (b.urgentMatches.length !== a.urgentMatches.length) {
          return b.urgentMatches.length - a.urgentMatches.length;
        }
        return b.matchPercent - a.matchPercent;
      });
  }, [recipes, items]);

  // Statistiques anti-gaspi mémorisées avec useMemo
  const stats = useMemo<FridgeStats>(() => {
    let urgentCount = 0;
    let soonCount = 0;
    let expiredCount = 0;

    items.forEach((item) => {
      const level = getUrgencyLevel(item.expiryDate);
      if (level === 'urgent') urgentCount += 1;
      else if (level === 'soon') soonCount += 1;
      else if (level === 'expired') expiredCount += 1;
    });

    const savedLogs = impactLog.filter((l) => l.action === 'saved');
    const cookedLogs = impactLog.filter((l) => l.action === 'cooked');
    const wastedLogs = impactLog.filter((l) => l.action === 'wasted');

    const savedEur = [...savedLogs, ...cookedLogs].reduce((s, l) => s + l.valueEur, 0);
    const wastedEur = wastedLogs.reduce((s, l) => s + l.valueEur, 0);

    const positiveActions = savedLogs.length + cookedLogs.length;
    const totalResolved = positiveActions + wastedLogs.length;
    const antiWasteRate =
      totalResolved > 0 ? Math.round((positiveActions / totalResolved) * 100) : 100;

    const categoryMap = new Map<string, number>();
    items.forEach((item) => {
      categoryMap.set(item.category, (categoryMap.get(item.category) ?? 0) + 1);
    });

    const categoryBreakdown = Array.from(categoryMap.entries())
      .map(([category, count]) => ({
        category,
        count,
        percentage: items.length > 0 ? Math.round((count / items.length) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalItems: items.length,
      urgentCount,
      soonCount,
      expiredCount,
      savedCount: savedLogs.length,
      cookedCount: cookedLogs.length,
      wastedCount: wastedLogs.length,
      savedEur: Math.round(savedEur * 100) / 100,
      wastedEur: Math.round(wastedEur * 100) / 100,
      antiWasteRate,
      categoryBreakdown,
    };
  }, [items, impactLog]);

  const value = useMemo<FridgeContextValue>(
    () => ({
      items,
      recipes,
      matchedRecipes,
      shoppingList,
      impactLog,
      stats,
      isLoading,
      error,
      theme,
      toast,
      toggleTheme,
      refreshState,
      addItem,
      updateItem,
      deleteItem,
      resolveItem,
      cookRecipe,
      addShoppingItem,
      toggleShoppingItem,
      deleteShoppingItem,
      clearCheckedShopping,
      dismissToast,
    }),
    [
      items,
      recipes,
      matchedRecipes,
      shoppingList,
      impactLog,
      stats,
      isLoading,
      error,
      theme,
      toast,
      toggleTheme,
      refreshState,
      addItem,
      updateItem,
      deleteItem,
      resolveItem,
      cookRecipe,
      addShoppingItem,
      toggleShoppingItem,
      deleteShoppingItem,
      clearCheckedShopping,
      dismissToast,
    ],
  );

  return <FridgeContext.Provider value={value}>{children}</FridgeContext.Provider>;
}

export function useFridge(): FridgeContextValue {
  const ctx = useContext(FridgeContext);
  if (!ctx) {
    throw new Error('useFridge doit être utilisé à l’intérieur de FridgeProvider.');
  }
  return ctx;
}
