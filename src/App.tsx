/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/src/components/Layout';
import { LibraryProvider } from '@/src/context/LibraryContext';
import { BookDetailPage } from '@/src/pages/BookDetailPage';
import { BookFormPage } from '@/src/pages/BookFormPage';
import { FavoritesPage } from '@/src/pages/FavoritesPage';
import { HomePage } from '@/src/pages/HomePage';
import { LibraryPage } from '@/src/pages/LibraryPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <LibraryProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalogue" element={<LibraryPage />} />
            <Route path="/livres/:id" element={<BookDetailPage />} />
            <Route path="/ajouter" element={<BookFormPage />} />
            <Route path="/modifier/:id" element={<BookFormPage />} />
            <Route path="/favoris" element={<FavoritesPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </LibraryProvider>
    </BrowserRouter>
  );
}
