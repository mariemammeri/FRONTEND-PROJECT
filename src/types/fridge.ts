export type FoodCategory =
  | 'Légumes'
  | 'Fruits'
  | 'Produits laitiers'
  | 'Protéines'
  | 'Épicerie'
  | 'Restes';

export type StorageZone = 'Réfrigérateur' | 'Congélateur' | 'Placard';

export type FoodUnit = 'g' | 'pièce(s)' | 'mL' | 'L' | 'boîte(s)';

export type UrgencyLevel = 'expired' | 'urgent' | 'soon' | 'ok';

export interface FridgeItem {
  id: string;
  name: string;
  category: FoodCategory;
  zone: StorageZone;
  quantity: number;
  unit: FoodUnit;
  expiryDate: string; // YYYY-MM-DD
  estimatedPrice: number; // EUR
  note: string;
  addedAt: string;
}

export interface FridgeItemFormData {
  name: string;
  category: FoodCategory;
  zone: StorageZone;
  quantity: string;
  unit: FoodUnit;
  expiryDate: string;
  estimatedPrice: string;
  note: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  prepMinutes: number;
  servings: number;
  difficulty: 'Facile' | 'Moyen';
  vegetarian: boolean;
  ingredients: string[]; // Noms simplifiés pour le matching
  steps: string[];
  imageUrl: string;
  tone: 'forest' | 'slate' | 'amber' | 'sage';
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  checked: boolean;
  addedFrom?: string;
}

export type ImpactAction = 'saved' | 'cooked' | 'wasted';

export interface ImpactLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  action: ImpactAction;
  label: string;
  valueEur: number;
}

export interface AppDataState {
  items: FridgeItem[];
  recipes: Recipe[];
  shoppingList: ShoppingItem[];
  impactLog: ImpactLogEntry[];
}

export const FOOD_CATEGORIES: FoodCategory[] = [
  'Légumes',
  'Fruits',
  'Produits laitiers',
  'Protéines',
  'Épicerie',
  'Restes',
];

export const STORAGE_ZONES: StorageZone[] = [
  'Réfrigérateur',
  'Congélateur',
  'Placard',
];

export const FOOD_UNITS: FoodUnit[] = [
  'pièce(s)',
  'g',
  'mL',
  'L',
  'boîte(s)',
];

/**
 * Calcule le nombre de jours restants avant la date de péremption.
 * (< 0 = expiré, 0 = aujourd'hui, 1 = demain, etc.)
 */
export function getDaysUntilExpiry(expiryDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${expiryDate}T00:00:00`);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function getUrgencyLevel(expiryDate: string): UrgencyLevel {
  const days = getDaysUntilExpiry(expiryDate);
  if (days < 0) return 'expired';
  if (days <= 2) return 'urgent';
  if (days <= 5) return 'soon';
  return 'ok';
}

export function formatExpiryLabel(expiryDate: string): string {
  const days = getDaysUntilExpiry(expiryDate);
  if (days < -1) return `Expiré depuis ${Math.abs(days)} j`;
  if (days === -1) return 'Expiré hier';
  if (days === 0) return 'À manger aujourd’hui';
  if (days === 1) return 'Expire demain';
  return `Dans ${days} jours`;
}

export function getUrgencyMeta(level: UrgencyLevel): {
  label: string;
  textClass: string;
  barClass: string;
} {
  switch (level) {
    case 'expired':
      return {
        label: 'Expiré',
        textClass: 'text-[#8F2430] dark:text-[#F28B95]',
        barClass: 'bg-[#8F2430] dark:bg-[#F28B95]',
      };
    case 'urgent':
      return {
        label: 'Urgent',
        textClass: 'text-[#A04914] dark:text-[#F3A873]',
        barClass: 'bg-[#B45309] dark:bg-[#F3A873]',
      };
    case 'soon':
      return {
        label: 'Bientôt',
        textClass: 'text-[#6F5E17] dark:text-[#E5CE72]',
        barClass: 'bg-[#8A7420] dark:bg-[#E5CE72]',
      };
    case 'ok':
    default:
      return {
        label: 'Frais',
        textClass: 'text-[#1E4D3B] dark:text-[#6FB596]',
        barClass: 'bg-[#1E4D3B] dark:bg-[#6FB596]',
      };
  }
}

/** Normalise une chaîne pour comparer un ingrédient de recette avec le frigo */
export function normalizeFoodText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export function doesIngredientMatchItem(ingredient: string, itemName: string): boolean {
  const ing = normalizeFoodText(ingredient);
  const name = normalizeFoodText(itemName);
  if (!ing || !name) return false;
  if (name.includes(ing) || ing.includes(name)) return true;

  // Tolère le singulier / pluriel simple (s)
  const ingBase = ing.replace(/s\b/g, '');
  const nameBase = name.replace(/s\b/g, '');
  return nameBase.includes(ingBase) || ingBase.includes(nameBase);
}

export function addDaysISO(daysOffset: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
