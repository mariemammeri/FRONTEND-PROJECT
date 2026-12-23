/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '@/src/components/Layout';
import { FridgeProvider } from '@/src/context/FridgeContext';
import { FridgePage } from '@/src/pages/FridgePage';
import { HomePage } from '@/src/pages/HomePage';
import { ImpactPage } from '@/src/pages/ImpactPage';
import { ItemFormPage } from '@/src/pages/ItemFormPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';
import { RecipeDetailPage } from '@/src/pages/RecipeDetailPage';
import { RecipesPage } from '@/src/pages/RecipesPage';
import { ShoppingPage } from '@/src/pages/ShoppingPage';

export default function App() {
  return (
    <BrowserRouter>
      <FridgeProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/frigo" element={<FridgePage />} />
            <Route path="/ajouter" element={<ItemFormPage />} />
            <Route path="/modifier/:id" element={<ItemFormPage />} />
            <Route path="/recettes" element={<RecipesPage />} />
            <Route path="/recettes/:id" element={<RecipeDetailPage />} />
            <Route path="/courses" element={<ShoppingPage />} />
            <Route path="/bilan" element={<ImpactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </FridgeProvider>
    </BrowserRouter>
  );
}
