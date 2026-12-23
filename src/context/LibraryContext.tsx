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
import { bookService } from '@/src/services/bookService';
import type { Book, BookFormData, BookStatus } from '@/src/types/book';

export type ThemeMode = 'light' | 'dark';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'error';
}

export interface LibraryStats {
  total: number;
  read: number;
  reading: number;
  toRead: number;
  pagesRead: number;
  averageRating: number | null;
}

interface LibraryContextValue {
  books: Book[];
  isLoading: boolean;
  error: string | null;
  favorites: string[];
  theme: ThemeMode;
  stats: LibraryStats;
  toast: ToastMessage | null;
  toggleTheme: () => void;
  toggleFavorite: (bookId: string) => void;
  isFavorite: (bookId: string) => boolean;
  refreshBooks: () => Promise<void>;
  addBook: (data: BookFormData) => Promise<Book>;
  updateBook: (id: string, data: Partial<BookFormData> | Partial<Book>) => Promise<Book>;
  updateBookStatus: (id: string, status: BookStatus) => Promise<void>;
  deleteBook: (id: string) => Promise<void>;
  dismissToast: () => void;
}

const LibraryContext = createContext<LibraryContextValue | undefined>(undefined);

interface LibraryProviderProps {
  children: ReactNode;
}

export function LibraryProvider({ children }: LibraryProviderProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Persistance locale via notre custom hook useLocalStorage
  const [favorites, setFavorites] = useLocalStorage<string[]>('folio_favorites', [
    'bk-etranger',
    'bk-petit-prince',
  ]);
  const [theme, setTheme] = useLocalStorage<ThemeMode>('folio_theme', 'light');

  const showToast = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // Disparaît automatiquement après 3.5 secondes
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Synchronise la classe .dark sur <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const refreshBooks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await bookService.getAll();
      setBooks(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible de charger les livres depuis le serveur.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Chargement initial via l'API REST au montage du Provider
  useEffect(() => {
    void refreshBooks();
  }, [refreshBooks]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, [setTheme]);

  const toggleFavorite = useCallback(
    (bookId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(bookId);
        showToast(exists ? 'Retiré des favoris.' : 'Ajouté aux favoris.');
        return exists ? prev.filter((id) => id !== bookId) : [...prev, bookId];
      });
    },
    [setFavorites, showToast],
  );

  const isFavorite = useCallback(
    (bookId: string) => favorites.includes(bookId),
    [favorites],
  );

  const addBook = useCallback(
    async (data: BookFormData) => {
      const created = await bookService.create(data);
      setBooks((prev) => [created, ...prev]);
      showToast(`« ${created.title} » a été ajouté à la bibliothèque.`);
      return created;
    },
    [showToast],
  );

  const updateBook = useCallback(
    async (id: string, data: Partial<BookFormData> | Partial<Book>) => {
      const updated = await bookService.update(id, data);
      setBooks((prev) => prev.map((book) => (book.id === id ? updated : book)));
      showToast(`« ${updated.title} » a été mis à jour.`);
      return updated;
    },
    [showToast],
  );

  const updateBookStatus = useCallback(
    async (id: string, status: BookStatus) => {
      const updated = await bookService.update(id, { status });
      setBooks((prev) => prev.map((book) => (book.id === id ? updated : book)));
      showToast('Statut de lecture mis à jour.');
    },
    [showToast],
  );

  const deleteBook = useCallback(
    async (id: string) => {
      const target = books.find((b) => b.id === id);
      await bookService.remove(id);
      setBooks((prev) => prev.filter((book) => book.id !== id));
      setFavorites((prev) => prev.filter((favId) => favId !== id));
      showToast(
        target
          ? `« ${target.title} » a été supprimé.`
          : 'Livre supprimé.',
      );
    },
    [books, setFavorites, showToast],
  );

  // Calcul des statistiques mémorisé avec useMemo
  const stats = useMemo<LibraryStats>(() => {
    const readBooks = books.filter((book) => book.status === 'read');
    const readingBooks = books.filter((book) => book.status === 'reading');
    const toReadBooks = books.filter((book) => book.status === 'to-read');
    const pagesRead = readBooks.reduce((sum, book) => sum + book.pages, 0);
    const ratedBooks = books.filter((book) => book.rating !== null);
    const averageRating =
      ratedBooks.length > 0
        ? ratedBooks.reduce((sum, book) => sum + (book.rating ?? 0), 0) / ratedBooks.length
        : null;

    return {
      total: books.length,
      read: readBooks.length,
      reading: readingBooks.length,
      toRead: toReadBooks.length,
      pagesRead,
      averageRating,
    };
  }, [books]);

  const value = useMemo<LibraryContextValue>(
    () => ({
      books,
      isLoading,
      error,
      favorites,
      theme,
      stats,
      toast,
      toggleTheme,
      toggleFavorite,
      isFavorite,
      refreshBooks,
      addBook,
      updateBook,
      updateBookStatus,
      deleteBook,
      dismissToast,
    }),
    [
      books,
      isLoading,
      error,
      favorites,
      theme,
      stats,
      toast,
      toggleTheme,
      toggleFavorite,
      isFavorite,
      refreshBooks,
      addBook,
      updateBook,
      updateBookStatus,
      deleteBook,
      dismissToast,
    ],
  );

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}

export function useLibrary(): LibraryContextValue {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary doit être utilisé à l’intérieur de LibraryProvider.');
  }
  return context;
}
