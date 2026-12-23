import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type FoodCategory =
  | 'Légumes'
  | 'Fruits'
  | 'Produits laitiers'
  | 'Protéines'
  | 'Épicerie'
  | 'Restes';
type StorageZone = 'Réfrigérateur' | 'Congélateur' | 'Placard';
type FoodUnit = 'g' | 'pièce(s)' | 'mL' | 'L' | 'boîte(s)';
type ImpactAction = 'saved' | 'cooked' | 'wasted';

interface FridgeItem {
  id: string;
  name: string;
  category: FoodCategory;
  zone: StorageZone;
  quantity: number;
  unit: FoodUnit;
  expiryDate: string;
  estimatedPrice: number;
  note: string;
  addedAt: string;
}

interface Recipe {
  id: string;
  title: string;
  description: string;
  prepMinutes: number;
  servings: number;
  difficulty: 'Facile' | 'Moyen';
  vegetarian: boolean;
  ingredients: string[];
  steps: string[];
  imageUrl: string;
  tone: 'forest' | 'slate' | 'amber' | 'sage';
}

interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  checked: boolean;
  addedFrom?: string;
}

interface ImpactLogEntry {
  id: string;
  date: string;
  action: ImpactAction;
  label: string;
  valueEur: number;
}

interface DbState {
  items: FridgeItem[];
  recipes: Recipe[];
  shoppingList: ShoppingItem[];
  impactLog: ImpactLogEntry[];
}

const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'frigozero.json');

function daysFromToday(offset: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function matchesIngredient(ingredient: string, itemName: string): boolean {
  const ing = normalize(ingredient).replace(/s\b/g, '');
  const name = normalize(itemName).replace(/s\b/g, '');
  return Boolean(ing && name && (name.includes(ing) || ing.includes(name)));
}

function buildSeedState(): DbState {
  return {
    items: [
      {
        id: 'it-epinards',
        name: 'Épinards frais',
        category: 'Légumes',
        zone: 'Réfrigérateur',
        quantity: 200,
        unit: 'g',
        expiryDate: daysFromToday(0),
        estimatedPrice: 2.8,
        note: 'Sachet ouvert hier, parfait en omelette.',
        addedAt: daysFromToday(-4),
      },
      {
        id: 'it-tomates-cerises',
        name: 'Tomates cerises',
        category: 'Légumes',
        zone: 'Réfrigérateur',
        quantity: 250,
        unit: 'g',
        expiryDate: daysFromToday(1),
        estimatedPrice: 2.6,
        note: 'Très mûres, à rôtir ou en salade.',
        addedAt: daysFromToday(-5),
      },
      {
        id: 'it-courgettes',
        name: 'Courgettes',
        category: 'Légumes',
        zone: 'Réfrigérateur',
        quantity: 2,
        unit: 'pièce(s)',
        expiryDate: daysFromToday(2),
        estimatedPrice: 2.1,
        note: 'Idéales en poêlée méditerranéenne.',
        addedAt: daysFromToday(-3),
      },
      {
        id: 'it-fromage-chevre',
        name: 'Fromage de chèvre frais',
        category: 'Produits laitiers',
        zone: 'Réfrigérateur',
        quantity: 150,
        unit: 'g',
        expiryDate: daysFromToday(2),
        estimatedPrice: 3.2,
        note: 'Entamé, à finir rapidement.',
        addedAt: daysFromToday(-6),
      },
      {
        id: 'it-oeufs',
        name: 'Œufs frais',
        category: 'Protéines',
        zone: 'Réfrigérateur',
        quantity: 6,
        unit: 'pièce(s)',
        expiryDate: daysFromToday(4),
        estimatedPrice: 2.4,
        note: 'Plein air.',
        addedAt: daysFromToday(-5),
      },
      {
        id: 'it-carottes',
        name: 'Carottes',
        category: 'Légumes',
        zone: 'Réfrigérateur',
        quantity: 500,
        unit: 'g',
        expiryDate: daysFromToday(5),
        estimatedPrice: 1.9,
        note: 'Pour un velouté ou des bâtonnets.',
        addedAt: daysFromToday(-2),
      },
      {
        id: 'it-creme',
        name: 'Crème fraîche',
        category: 'Produits laitiers',
        zone: 'Réfrigérateur',
        quantity: 200,
        unit: 'mL',
        expiryDate: daysFromToday(3),
        estimatedPrice: 1.7,
        note: 'Pot presque plein.',
        addedAt: daysFromToday(-4),
      },
      {
        id: 'it-pommes',
        name: 'Pommes vertes',
        category: 'Fruits',
        zone: 'Réfrigérateur',
        quantity: 3,
        unit: 'pièce(s)',
        expiryDate: daysFromToday(8),
        estimatedPrice: 2.5,
        note: 'Bien croquantes.',
        addedAt: daysFromToday(-2),
      },
      {
        id: 'it-pois-chiches',
        name: 'Pois chiches',
        category: 'Épicerie',
        zone: 'Placard',
        quantity: 1,
        unit: 'boîte(s)',
        expiryDate: daysFromToday(180),
        estimatedPrice: 1.3,
        note: 'Conserve 400 g.',
        addedAt: daysFromToday(-12),
      },
      {
        id: 'it-pates',
        name: 'Pâtes complètes',
        category: 'Épicerie',
        zone: 'Placard',
        quantity: 500,
        unit: 'g',
        expiryDate: daysFromToday(240),
        estimatedPrice: 1.8,
        note: 'Penne.',
        addedAt: daysFromToday(-15),
      },
    ],
    recipes: [
      {
        id: 'rc-omelette-herbes',
        title: 'Omelette aux épinards et tomates rôties',
        description:
          'Une omelette moelleuse idéale pour sauver des épinards frais et des tomates cerises en moins de 15 minutes.',
        prepMinutes: 15,
        servings: 2,
        difficulty: 'Facile',
        vegetarian: true,
        ingredients: ['Œufs', 'Épinards', 'Tomates cerises', 'Fromage de chèvre'],
        steps: [
          'Faites revenir les tomates cerises coupées en deux dans une poêle chaude avec un filet d’huile d’olive.',
          'Ajoutez les épinards lavés et laissez-les tomber 2 minutes.',
          'Battez les œufs, versez-les dans la poêle et parsemez de fromage de chèvre émietté.',
          'Laissez cuire à feu doux jusqu’à obtenir une texture baveuse, puis repliez et servez.',
        ],
        imageUrl: '/src/assets/images/recipe_omelette_herbes_1798060583715.jpg',
        tone: 'forest',
      },
      {
        id: 'rc-poelee-legumes',
        title: 'Poêlée de courgettes, tomates et pois chiches',
        description:
          'Un plat complet, parfumé aux herbes, parfait pour vider le bac à légumes sans rien gaspiller.',
        prepMinutes: 25,
        servings: 3,
        difficulty: 'Facile',
        vegetarian: true,
        ingredients: ['Courgettes', 'Tomates cerises', 'Pois chiches', 'Oignon'],
        steps: [
          'Coupez les courgettes en demi-lunes et émincez l’oignon.',
          'Faites dorer les légumes 10 minutes à feu vif avec de l’huile d’olive.',
          'Ajoutez les pois chiches égouttés et les tomates cerises, poursuivez la cuisson 8 minutes.',
          'Assaisonnez avec du sel, du poivre et des herbes fraîches avant de servir.',
        ],
        imageUrl: '/src/assets/images/recipe_poelee_legumes_1798060583994.jpg',
        tone: 'sage',
      },
      {
        id: 'rc-soupe-carottes',
        title: 'Velouté de carottes crémeux',
        description:
          'Douce et réconfortante, cette soupe utilise facilement des carottes fatiguées et un fond de crème fraîche.',
        prepMinutes: 30,
        servings: 4,
        difficulty: 'Facile',
        vegetarian: true,
        ingredients: ['Carottes', 'Crème fraîche', 'Oignon'],
        steps: [
          'Épluchez et coupez les carottes en rondelles.',
          'Faites revenir l’oignon émincé dans une casserole, ajoutez les carottes et couvrez d’eau.',
          'Laissez mijoter 20 minutes jusqu’à ce que les carottes soient tendres.',
          'Mixez finement avec une cuillère de crème fraîche et servez chaud.',
        ],
        imageUrl: '/src/assets/images/recipe_soupe_carottes_1798060584384.jpg',
        tone: 'amber',
      },
      {
        id: 'rc-salade-pommes',
        title: 'Salade croquante pomme, chèvre et épinards',
        description:
          'Fraîche et équilibrée pour assembler en 10 minutes des jeunes pousses, une pomme et du fromage entamé.',
        prepMinutes: 10,
        servings: 2,
        difficulty: 'Facile',
        vegetarian: true,
        ingredients: ['Pommes', 'Épinards', 'Fromage de chèvre', 'Noix'],
        steps: [
          'Rincez et essorez les jeunes pousses d’épinards.',
          'Coupez les pommes en fines lamelles.',
          'Disposez dans deux assiettes avec le fromage de chèvre émietté et les noix concassées.',
          'Assaisonnez d’huile d’olive, de vinaigre et de poivre.',
        ],
        imageUrl: '/src/assets/images/recipe_salade_pommes_1798060585027.jpg',
        tone: 'forest',
      },
      {
        id: 'rc-pates-courgettes',
        title: 'Pâtes crémeuses aux courgettes et chèvre',
        description:
          'Un dîner express qui associe les pâtes du placard avec des courgettes et du fromage à consommer rapidement.',
        prepMinutes: 20,
        servings: 2,
        difficulty: 'Facile',
        vegetarian: true,
        ingredients: ['Pâtes', 'Courgettes', 'Crème fraîche', 'Fromage de chèvre'],
        steps: [
          'Faites cuire les pâtes selon les indications du paquet.',
          'Pendant ce temps, poêlez les courgettes râpées ou en petits dés pendant 8 minutes.',
          'Ajoutez la crème fraîche et le fromage de chèvre, mélangez pour créer la sauce.',
          'Incorporez les pâtes égouttées avec un peu d’eau de cuisson et servez immédiatement.',
        ],
        imageUrl: '',
        tone: 'slate',
      },
      {
        id: 'rc-shakshuka-rapide',
        title: 'Œufs mijotés aux tomates et épinards',
        description:
          'Inspiré de la shakshuka, parfait pour un dîner unique directement dans la poêle.',
        prepMinutes: 20,
        servings: 2,
        difficulty: 'Facile',
        vegetarian: true,
        ingredients: ['Œufs', 'Tomates cerises', 'Épinards', 'Ail'],
        steps: [
          'Faites revenir l’ail et les tomates cerises coupées jusqu’à obtenir une sauce épaisse.',
          'Ajoutez les épinards et laissez réduire 2 minutes.',
          'Creusez des petits puits et cassez les œufs dedans.',
          'Couvrez et laissez cuire 5 minutes jusqu’à ce que le blanc soit pris.',
        ],
        imageUrl: '',
        tone: 'amber',
      },
    ],
    shoppingList: [
      { id: 'sh-1', name: 'Oignon rouge', quantity: '2 pièces', checked: false, addedFrom: 'Poêlée de légumes' },
      { id: 'sh-2', name: 'Noix décortiquées', quantity: '100 g', checked: false, addedFrom: 'Salade pomme & chèvre' },
      { id: 'sh-3', name: 'Pain au levain', quantity: '1 miche', checked: true },
    ],
    impactLog: [
      {
        id: 'log-1',
        date: daysFromToday(-1),
        action: 'cooked',
        label: 'Omelette aux fines herbes',
        valueEur: 5.4,
      },
      {
        id: 'log-2',
        date: daysFromToday(-3),
        action: 'saved',
        label: 'Yaourts nature (lot de 4)',
        valueEur: 2.3,
      },
      {
        id: 'log-3',
        date: daysFromToday(-5),
        action: 'saved',
        label: 'Pain complet tranché',
        valueEur: 1.9,
      },
      {
        id: 'log-4',
        date: daysFromToday(-6),
        action: 'wasted',
        label: 'Coriandre fraîche oubliée',
        valueEur: 1.2,
      },
    ],
  };
}

function ensureDataFile(): DbState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      const seed = buildSeedState();
      fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf-8');
      return seed;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DbState>;
    if (!Array.isArray(parsed.items) || !Array.isArray(parsed.recipes)) {
      return buildSeedState();
    }
    return {
      items: parsed.items,
      recipes: parsed.recipes,
      shoppingList: Array.isArray(parsed.shoppingList) ? parsed.shoppingList : [],
      impactLog: Array.isArray(parsed.impactLog) ? parsed.impactLog : [],
    };
  } catch {
    return buildSeedState();
  }
}

function saveState(state: DbState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

const VALID_CATEGORIES: FoodCategory[] = [
  'Légumes',
  'Fruits',
  'Produits laitiers',
  'Protéines',
  'Épicerie',
  'Restes',
];
const VALID_ZONES: StorageZone[] = ['Réfrigérateur', 'Congélateur', 'Placard'];
const VALID_UNITS: FoodUnit[] = ['g', 'pièce(s)', 'mL', 'L', 'boîte(s)'];

function validateItem(body: Record<string, unknown>): {
  errors: Record<string, string>;
  data?: Omit<FridgeItem, 'id' | 'addedAt'>;
} {
  const errors: Record<string, string> = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const category = VALID_CATEGORIES.includes(body.category as FoodCategory)
    ? (body.category as FoodCategory)
    : 'Légumes';
  const zone = VALID_ZONES.includes(body.zone as StorageZone)
    ? (body.zone as StorageZone)
    : 'Réfrigérateur';
  const unit = VALID_UNITS.includes(body.unit as FoodUnit)
    ? (body.unit as FoodUnit)
    : 'pièce(s)';
  const quantity = Number(body.quantity);
  const estimatedPrice = Number(body.estimatedPrice);
  const expiryDate = typeof body.expiryDate === 'string' ? body.expiryDate.trim() : '';
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 240) : '';

  if (name.length < 2) errors.name = 'Le nom de l’aliment doit contenir au moins 2 caractères.';
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 10000) {
    errors.quantity = 'Indiquez une quantité strictement positive.';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiryDate)) {
    errors.expiryDate = 'Veuillez choisir une date de péremption valide.';
  }
  if (!Number.isFinite(estimatedPrice) || estimatedPrice < 0 || estimatedPrice > 500) {
    errors.estimatedPrice = 'Indiquez un prix estimé entre 0 et 500 €.';
  }

  if (Object.keys(errors).length > 0) return { errors };

  return {
    errors,
    data: {
      name,
      category,
      zone,
      quantity: Math.round(quantity * 100) / 100,
      unit,
      expiryDate,
      estimatedPrice: Math.round(estimatedPrice * 100) / 100,
      note,
    },
  };
}

let db: DbState = ensureDataFile();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Lecture globale de l'état
  app.get('/api/state', (_req: Request, res: Response) => {
    res.json(db);
  });

  // CRUD Aliments
  app.get('/api/items', (_req: Request, res: Response) => {
    res.json(db.items);
  });

  app.post('/api/items', (req: Request, res: Response) => {
    const { errors, data } = validateItem((req.body ?? {}) as Record<string, unknown>);
    if (!data) {
      res.status(400).json({ message: 'Données invalides.', errors });
      return;
    }
    const created: FridgeItem = {
      id: `it-${Date.now().toString(36)}`,
      ...data,
      addedAt: daysFromToday(0),
    };
    db = { ...db, items: [created, ...db.items] };
    saveState(db);
    res.status(201).json(created);
  });

  app.put('/api/items/:id', (req: Request, res: Response) => {
    const index = db.items.findIndex((it) => it.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ message: 'Aliment introuvable.' });
      return;
    }
    const existing = db.items[index];
    const merged = { ...existing, ...(req.body ?? {}) } as Record<string, unknown>;
    const { errors, data } = validateItem(merged);
    if (!data) {
      res.status(400).json({ message: 'Données invalides.', errors });
      return;
    }
    const updated: FridgeItem = { ...existing, ...data };
    const nextItems = [...db.items];
    nextItems[index] = updated;
    db = { ...db, items: nextItems };
    saveState(db);
    res.json(updated);
  });

  app.delete('/api/items/:id', (req: Request, res: Response) => {
    const exists = db.items.some((it) => it.id === req.params.id);
    if (!exists) {
      res.status(404).json({ message: 'Aliment introuvable.' });
      return;
    }
    db = { ...db, items: db.items.filter((it) => it.id !== req.params.id) };
    saveState(db);
    res.status(204).send();
  });

  // Marquer un aliment comme consommé (sauvé) ou jeté
  app.post('/api/items/:id/resolve', (req: Request, res: Response) => {
    const target = db.items.find((it) => it.id === req.params.id);
    if (!target) {
      res.status(404).json({ message: 'Aliment introuvable.' });
      return;
    }
    const body = (req.body ?? {}) as { action?: ImpactAction };
    const action: ImpactAction = body.action === 'wasted' ? 'wasted' : 'saved';

    const logEntry: ImpactLogEntry = {
      id: `log-${Date.now().toString(36)}`,
      date: daysFromToday(0),
      action,
      label: target.name,
      valueEur: target.estimatedPrice,
    };

    db = {
      ...db,
      items: db.items.filter((it) => it.id !== target.id),
      impactLog: [logEntry, ...db.impactLog],
    };
    saveState(db);
    res.json(db);
  });

  // Cuisiner une recette : retire les ingrédients utilisés du frigo et ajoute un repas sauvé
  app.post('/api/recipes/:id/cook', (req: Request, res: Response) => {
    const recipe = db.recipes.find((r) => r.id === req.params.id);
    if (!recipe) {
      res.status(404).json({ message: 'Recette introuvable.' });
      return;
    }

    const usedIds = new Set<string>();
    let savedValue = 0;

    recipe.ingredients.forEach((ing) => {
      const match = db.items.find(
        (it) => !usedIds.has(it.id) && matchesIngredient(ing, it.name),
      );
      if (match) {
        usedIds.add(match.id);
        savedValue += match.estimatedPrice;
      }
    });

    const logEntry: ImpactLogEntry = {
      id: `log-${Date.now().toString(36)}`,
      date: daysFromToday(0),
      action: 'cooked',
      label: recipe.title,
      valueEur: Math.round(savedValue * 100) / 100,
    };

    db = {
      ...db,
      items: db.items.filter((it) => !usedIds.has(it.id)),
      impactLog: [logEntry, ...db.impactLog],
    };
    saveState(db);
    res.json({
      state: db,
      consumedCount: usedIds.size,
      savedValueEur: logEntry.valueEur,
    });
  });

  // Liste de courses CRUD
  app.post('/api/shopping', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const quantity = typeof body.quantity === 'string' && body.quantity.trim()
      ? body.quantity.trim()
      : '1 unité';
    const addedFrom = typeof body.addedFrom === 'string' ? body.addedFrom.trim() : undefined;

    if (name.length < 2) {
      res.status(400).json({ message: 'Indiquez un nom d’article valide.' });
      return;
    }

    const created: ShoppingItem = {
      id: `sh-${Date.now().toString(36)}`,
      name,
      quantity,
      checked: false,
      addedFrom,
    };
    db = { ...db, shoppingList: [created, ...db.shoppingList] };
    saveState(db);
    res.status(201).json(created);
  });

  app.put('/api/shopping/:id', (req: Request, res: Response) => {
    const index = db.shoppingList.findIndex((s) => s.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ message: 'Article introuvable.' });
      return;
    }
    const existing = db.shoppingList[index];
    const body = (req.body ?? {}) as Partial<ShoppingItem>;
    const updated: ShoppingItem = {
      ...existing,
      checked: typeof body.checked === 'boolean' ? body.checked : existing.checked,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim() : existing.name,
      quantity:
        typeof body.quantity === 'string' && body.quantity.trim()
          ? body.quantity.trim()
          : existing.quantity,
    };
    const nextList = [...db.shoppingList];
    nextList[index] = updated;
    db = { ...db, shoppingList: nextList };
    saveState(db);
    res.json(updated);
  });

  app.delete('/api/shopping/:id', (req: Request, res: Response) => {
    db = { ...db, shoppingList: db.shoppingList.filter((s) => s.id !== req.params.id) };
    saveState(db);
    res.status(204).send();
  });

  app.post('/api/shopping/clear-checked', (_req: Request, res: Response) => {
    db = { ...db, shoppingList: db.shoppingList.filter((s) => !s.checked) };
    saveState(db);
    res.json(db.shoppingList);
  });

  // Vite middleware en dev, fichiers statiques en prod
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur FrigoZéro démarré sur le port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Erreur au démarrage du serveur :', err);
  process.exit(1);
});
