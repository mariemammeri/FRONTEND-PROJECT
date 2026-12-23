import type {
  AppDataState,
  FridgeItem,
  FridgeItemFormData,
  ImpactAction,
  ShoppingItem,
} from '@/src/types/fridge';

interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, string>;
}

export class ApiValidationError extends Error {
  fieldErrors: Record<string, string>;

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiValidationError';
    this.fieldErrors = fieldErrors;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }
  const payload = (await response.json().catch(() => ({}))) as T & ApiErrorPayload;
  if (!response.ok) {
    if (response.status === 400 && payload.errors) {
      throw new ApiValidationError(
        payload.message || 'Certains champs sont invalides.',
        payload.errors,
      );
    }
    throw new Error(payload.message || `Erreur serveur (${response.status}).`);
  }
  return payload;
}

function serializeItem(data: FridgeItemFormData) {
  return {
    name: data.name.trim(),
    category: data.category,
    zone: data.zone,
    quantity: Number(data.quantity),
    unit: data.unit,
    expiryDate: data.expiryDate,
    estimatedPrice: Number(data.estimatedPrice),
    note: data.note.trim(),
  };
}

export const fridgeService = {
  async getState(): Promise<AppDataState> {
    const res = await fetch('/api/state');
    return handleResponse<AppDataState>(res);
  },

  async createItem(data: FridgeItemFormData): Promise<FridgeItem> {
    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serializeItem(data)),
    });
    return handleResponse<FridgeItem>(res);
  },

  async updateItem(
    id: string,
    data: FridgeItemFormData | Partial<FridgeItem>,
  ): Promise<FridgeItem> {
    const body =
      'quantity' in data && typeof data.quantity === 'string'
        ? serializeItem(data as FridgeItemFormData)
        : data;

    const res = await fetch(`/api/items/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return handleResponse<FridgeItem>(res);
  },

  async deleteItem(id: string): Promise<void> {
    const res = await fetch(`/api/items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(res);
  },

  async resolveItem(id: string, action: Exclude<ImpactAction, 'cooked'>): Promise<AppDataState> {
    const res = await fetch(`/api/items/${encodeURIComponent(id)}/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    return handleResponse<AppDataState>(res);
  },

  async cookRecipe(
    id: string,
  ): Promise<{ state: AppDataState; consumedCount: number; savedValueEur: number }> {
    const res = await fetch(`/api/recipes/${encodeURIComponent(id)}/cook`, {
      method: 'POST',
    });
    return handleResponse<{
      state: AppDataState;
      consumedCount: number;
      savedValueEur: number;
    }>(res);
  },

  async addShoppingItem(payload: {
    name: string;
    quantity?: string;
    addedFrom?: string;
  }): Promise<ShoppingItem> {
    const res = await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse<ShoppingItem>(res);
  },

  async updateShoppingItem(
    id: string,
    payload: Partial<ShoppingItem>,
  ): Promise<ShoppingItem> {
    const res = await fetch(`/api/shopping/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return handleResponse<ShoppingItem>(res);
  },

  async deleteShoppingItem(id: string): Promise<void> {
    const res = await fetch(`/api/shopping/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(res);
  },

  async clearCheckedShopping(): Promise<ShoppingItem[]> {
    const res = await fetch('/api/shopping/clear-checked', {
      method: 'POST',
    });
    return handleResponse<ShoppingItem[]>(res);
  },
};
