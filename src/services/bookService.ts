import type { Book, BookFormData } from '@/src/types/book';

const API_BASE = '/api/books';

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

function serializeForm(data: BookFormData) {
  return {
    title: data.title.trim(),
    author: data.author.trim(),
    genre: data.genre.trim(),
    year: Number(data.year),
    pages: Number(data.pages),
    status: data.status,
    rating: data.rating,
    summary: data.summary.trim(),
    notes: data.notes.trim(),
    coverUrl: data.coverUrl.trim(),
    coverTone: data.coverTone,
  };
}

export const bookService = {
  async getAll(): Promise<Book[]> {
    const response = await fetch(API_BASE);
    return handleResponse<Book[]>(response);
  },

  async getById(id: string): Promise<Book> {
    const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`);
    return handleResponse<Book>(response);
  },

  async create(data: BookFormData): Promise<Book> {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serializeForm(data)),
    });
    return handleResponse<Book>(response);
  },

  async update(id: string, data: Partial<BookFormData> | Partial<Book>): Promise<Book> {
    const body =
      'year' in data && typeof data.year === 'string'
        ? serializeForm(data as BookFormData)
        : data;

    const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return handleResponse<Book>(response);
  },

  async remove(id: string): Promise<void> {
    const response = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return handleResponse<void>(response);
  },
};
