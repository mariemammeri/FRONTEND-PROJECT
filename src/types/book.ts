export type BookStatus = 'to-read' | 'reading' | 'read';

export interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  year: number;
  pages: number;
  status: BookStatus;
  rating: number | null;
  summary: string;
  notes: string;
  coverUrl: string;
  coverTone: 'lapis' | 'slate' | 'forest' | 'plum';
  addedAt: string;
}

export interface BookFormData {
  title: string;
  author: string;
  genre: string;
  year: string;
  pages: string;
  status: BookStatus;
  rating: number | null;
  summary: string;
  notes: string;
  coverUrl: string;
  coverTone: 'lapis' | 'slate' | 'forest' | 'plum';
}

export const BOOK_STATUS_LABELS: Record<BookStatus, string> = {
  'to-read': 'À lire',
  reading: 'En cours',
  read: 'Lu',
};

export const BOOK_GENRES: string[] = [
  'Roman',
  'Classique',
  'Poésie',
  'Essai',
  'Science-fiction',
  'Histoire',
  'Philosophie',
  'Biographie',
];
