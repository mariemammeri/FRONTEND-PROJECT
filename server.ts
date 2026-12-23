import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type BookStatus = 'to-read' | 'reading' | 'read';
type CoverTone = 'lapis' | 'slate' | 'forest' | 'plum';

interface BookRecord {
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
  coverTone: CoverTone;
  addedAt: string;
}

const DATA_DIR = path.resolve(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'books.json');

const SEED_BOOKS: BookRecord[] = [
  {
    id: 'bk-etranger',
    title: "L'Étranger",
    author: 'Albert Camus',
    genre: 'Classique',
    year: 1942,
    pages: 184,
    status: 'read',
    rating: 5,
    summary:
      "Meursault apprend la mort de sa mère sans manifester d'émotion attendue. Sur une plage écrasée de soleil, un geste absurde scelle son destin face à une société qui juge autant son indifférence que son acte.",
    notes:
      "Écriture blanche saisissante. Les premières lignes et le face-à-face final avec l'aumônier restent inoubliables.",
    coverUrl: '/src/assets/images/cover_coastal_minimal_1798056999527.jpg',
    coverTone: 'lapis',
    addedAt: '2026-01-12',
  },
  {
    id: 'bk-petit-prince',
    title: 'Le Petit Prince',
    author: 'Antoine de Saint-Exupéry',
    genre: 'Poésie',
    year: 1943,
    pages: 96,
    status: 'read',
    rating: 5,
    summary:
      "Un aviateur en panne dans le désert rencontre un jeune garçon venu d'un astéroïde lointain. De planète en planète, son récit explore avec douceur l'amitié, la responsabilité et le regard que l'on porte sur l'essentiel.",
    notes:
      "Relu chaque hiver. Un livre court dont la simplicité apparente cache une vraie profondeur philosophique.",
    coverUrl: '/src/assets/images/cover_starry_dune_1798057001022.jpg',
    coverTone: 'lapis',
    addedAt: '2026-01-24',
  },
  {
    id: 'bk-villes-invisibles',
    title: 'Les Villes invisibles',
    author: 'Italo Calvino',
    genre: 'Roman',
    year: 1972,
    pages: 200,
    status: 'reading',
    rating: 4,
    summary:
      "Marco Polo décrit à l'empereur Kublai Khan cinquante-cinq cités imaginaires où s'entremêlent mémoire, désir, signes et reflets. Chaque description est un poème architectural miniature.",
    notes:
      "À lire lentement, une ou deux villes par soir pour savourer la construction mathématique et poétique.",
    coverUrl: '/src/assets/images/cover_modern_arches_1798056999746.jpg',
    coverTone: 'slate',
    addedAt: '2026-02-08',
  },
  {
    id: 'bk-mediterranee',
    title: "Noces, suivi de L'Été",
    author: 'Albert Camus',
    genre: 'Essai',
    year: 1939,
    pages: 192,
    status: 'read',
    rating: 4,
    summary:
      "Recueil d'essais lumineux consacrés aux paysages de la Méditerranée, à la lumière de Tipasa et à l'accord profond entre le corps humain, la mer et le silence des ruines.",
    notes:
      "Un véritable bol d'air et de clarté. Parfait en parallèle d'une lecture plus sombre.",
    coverUrl: '/src/assets/images/cover_botanical_ink_1798056998933.jpg',
    coverTone: 'forest',
    addedAt: '2026-02-19',
  },
  {
    id: 'bk-dune',
    title: 'Dune',
    author: 'Frank Herbert',
    genre: 'Science-fiction',
    year: 1965,
    pages: 688,
    status: 'to-read',
    rating: null,
    summary:
      "Sur la planète désertique Arrakis, unique source de l'Épice indispensable aux voyages spatiaux, la maison Atréides se retrouve prise au piège d'intrigues politiques, écologiques et religieuses.",
    notes: "Prévu pour les vacances d'été. Édition poche annotée.",
    coverUrl: '',
    coverTone: 'slate',
    addedAt: '2026-03-01',
  },
  {
    id: 'bk-samarcande',
    title: 'Samarcande',
    author: 'Amin Maalouf',
    genre: 'Histoire',
    year: 1988,
    pages: 384,
    status: 'read',
    rating: 5,
    summary:
      "À travers le destin du manuscrit des Rubaiyat d'Omar Khayyam, ce roman traverse les siècles entre la Perse médiévale et la quête moderne d'un voyageur américain passionné par la poésie.",
    notes:
      "Magnifique fresco historique, érudite mais toujours fluide et passionnante.",
    coverUrl: '',
    coverTone: 'lapis',
    addedAt: '2026-03-05',
  },
  {
    id: 'bk-memoires-hadrien',
    title: "Mémoires d'Hadrien",
    author: 'Marguerite Yourcenar',
    genre: 'Biographie',
    year: 1951,
    pages: 368,
    status: 'to-read',
    rating: null,
    summary:
      "Sous la forme d'une longue lettre adressée au futur empereur Marc Aurèle, Hadrien médite sur le pouvoir, l'art, la paix et la fragilité des civilisations au crépuscule de sa vie.",
    notes: "Recommandé pour la qualité exceptionnelle de la langue française.",
    coverUrl: '',
    coverTone: 'plum',
    addedAt: '2026-03-11',
  },
  {
    id: 'bk-mythe-sisyphe',
    title: 'Le Mythe de Sisyphe',
    author: 'Albert Camus',
    genre: 'Philosophie',
    year: 1942,
    pages: 187,
    status: 'reading',
    rating: null,
    summary:
      "Essai philosophique central sur la notion d'absurde : comment vivre pleinement et lucidement dans un monde dépourvu de sens prédéfini ? La figure de Sisyphe incarne la révolte et la persévérance.",
    notes: "Lecture exigeante mais structurante. Je prends des notes en marge.",
    coverUrl: '',
    coverTone: 'forest',
    addedAt: '2026-03-16',
  },
];

const VALID_STATUSES: BookStatus[] = ['to-read', 'reading', 'read'];
const VALID_TONES: CoverTone[] = ['lapis', 'slate', 'forest', 'plum'];

function ensureDataFile(): BookRecord[] {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(SEED_BOOKS, null, 2), 'utf-8');
      return [...SEED_BOOKS];
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [...SEED_BOOKS];
    }
    return parsed as BookRecord[];
  } catch {
    return [...SEED_BOOKS];
  }
}

function saveBooks(books: BookRecord[]): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(books, null, 2), 'utf-8');
}

function isSafeCoverUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateBookPayload(body: Record<string, unknown>): {
  errors: Record<string, string>;
  data?: Omit<BookRecord, 'id' | 'addedAt'>;
} {
  const errors: Record<string, string> = {};
  const maxYear = new Date().getFullYear() + 1;

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const author = typeof body.author === 'string' ? body.author.trim() : '';
  const genre = typeof body.genre === 'string' ? body.genre.trim() : '';
  const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  const coverUrl = typeof body.coverUrl === 'string' ? body.coverUrl.trim() : '';
  const status = typeof body.status === 'string' ? (body.status as BookStatus) : 'to-read';
  const coverTone =
    typeof body.coverTone === 'string' && VALID_TONES.includes(body.coverTone as CoverTone)
      ? (body.coverTone as CoverTone)
      : 'lapis';

  const year = Number(body.year);
  const pages = Number(body.pages);
  const rawRating = body.rating === null || body.rating === '' || body.rating === undefined ? null : Number(body.rating);

  if (title.length < 2) errors.title = 'Le titre doit contenir au moins 2 caractères.';
  if (author.length < 2) errors.author = "Le nom de l'auteur doit contenir au moins 2 caractères.";
  if (!genre) errors.genre = 'Veuillez sélectionner un genre.';
  if (!Number.isInteger(year) || year < 1450 || year > maxYear) {
    errors.year = `L'année doit être un nombre entier entre 1450 et ${maxYear}.`;
  }
  if (!Number.isInteger(pages) || pages < 10 || pages > 5000) {
    errors.pages = 'Le nombre de pages doit être compris entre 10 et 5000.';
  }
  if (!VALID_STATUSES.includes(status)) {
    errors.status = 'Statut de lecture invalide.';
  }
  if (summary.length < 20) {
    errors.summary = 'Le résumé doit contenir au moins 20 caractères.';
  }
  if (rawRating !== null && (!Number.isFinite(rawRating) || rawRating < 1 || rawRating > 5)) {
    errors.rating = 'La note doit être comprise entre 1 et 5.';
  }
  if (!isSafeCoverUrl(coverUrl)) {
    errors.coverUrl = "L'URL de couverture doit commencer par https:// ou http://.";
  }

  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  return {
    errors,
    data: {
      title,
      author,
      genre,
      year,
      pages,
      status,
      rating: rawRating === null ? null : Math.round(rawRating),
      summary,
      notes,
      coverUrl,
      coverTone,
    },
  };
}

let booksStore: BookRecord[] = ensureDataFile();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // REST API endpoints
  app.get('/api/books', (_req: Request, res: Response) => {
    res.json(booksStore);
  });

  app.get('/api/books/:id', (req: Request, res: Response) => {
    const book = booksStore.find((item) => item.id === req.params.id);
    if (!book) {
      res.status(404).json({ message: 'Livre introuvable.' });
      return;
    }
    res.json(book);
  });

  app.post('/api/books', (req: Request, res: Response) => {
    const { errors, data } = validateBookPayload((req.body ?? {}) as Record<string, unknown>);
    if (!data) {
      res.status(400).json({ message: 'Données invalides.', errors });
      return;
    }

    const newBook: BookRecord = {
      id: `bk-${Date.now().toString(36)}`,
      ...data,
      addedAt: new Date().toISOString().slice(0, 10),
    };

    booksStore = [newBook, ...booksStore];
    saveBooks(booksStore);
    res.status(201).json(newBook);
  });

  app.put('/api/books/:id', (req: Request, res: Response) => {
    const index = booksStore.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      res.status(404).json({ message: 'Livre introuvable.' });
      return;
    }

    const existing = booksStore[index];
    const mergedPayload = { ...existing, ...(req.body ?? {}) } as Record<string, unknown>;
    const { errors, data } = validateBookPayload(mergedPayload);
    if (!data) {
      res.status(400).json({ message: 'Données invalides.', errors });
      return;
    }

    const updatedBook: BookRecord = {
      ...existing,
      ...data,
    };

    booksStore[index] = updatedBook;
    saveBooks(booksStore);
    res.json(updatedBook);
  });

  app.delete('/api/books/:id', (req: Request, res: Response) => {
    const exists = booksStore.some((item) => item.id === req.params.id);
    if (!exists) {
      res.status(404).json({ message: 'Livre introuvable.' });
      return;
    }

    booksStore = booksStore.filter((item) => item.id !== req.params.id);
    saveBooks(booksStore);
    res.status(204).send();
  });

  // Mount Vite middleware in development, static dist files in production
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
    console.log(`Serveur Folio démarré sur le port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Erreur au démarrage du serveur :', err);
  process.exit(1);
});
