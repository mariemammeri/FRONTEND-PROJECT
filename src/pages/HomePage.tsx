import { ArrowRight } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { BookCard } from '@/src/components/BookCard';
import { EmptyState } from '@/src/components/EmptyState';
import { useLibrary } from '@/src/context/LibraryContext';

const HERO_IMAGE = '/src/assets/images/hero_reading_desk_1798056998249.jpg';

export function HomePage() {
  const { books, stats, isLoading, error, isFavorite, toggleFavorite, refreshBooks } =
    useLibrary();

  // Sélection mémorisée des 4 ouvrages mis en avant (avec couverture illustrée en priorité)
  const featuredBooks = useMemo(() => {
    const withCovers = books.filter((b) => Boolean(b.coverUrl));
    const others = books.filter((b) => !b.coverUrl);
    return [...withCovers, ...others].slice(0, 4);
  }, [books]);

  return (
    <div className="space-y-16 md:space-y-20">
      {/* Hero éditorial équilibré en 2 colonnes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center py-2">
          <p className="text-xs tracking-widest uppercase text-[#666058] dark:text-[#A8A29A] mb-4">
            Collection personnelle
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-medium leading-[1.12] tracking-tight text-[#1A1918] dark:text-[#F3F1ED] mb-5">
            Conservez, annotez et retrouvez vos lectures essentielles.
          </h1>
          <p className="text-base text-[#57524A] dark:text-[#B8B2A9] leading-relaxed max-w-xl mb-8">
            Un espace calme pour suivre votre avancée, rassembler vos coups de cœur
            et garder une trace durable de chaque livre lu ou à découvrir.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/catalogue"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-md bg-[#1E3A5F] text-white hover:bg-[#162B47] dark:bg-[#6B9BD2] dark:text-[#141413] dark:hover:bg-[#82AEE0] transition-colors whitespace-nowrap"
            >
              <span>Parcourir le catalogue</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/ajouter"
              className="inline-flex items-center justify-center px-5 py-3 text-sm font-medium rounded-md border border-[#D4CEC4] text-[#1A1918] hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#3A3733] dark:text-[#F3F1ED] dark:hover:border-[#6B9BD2] dark:hover:text-[#6B9BD2] transition-colors whitespace-nowrap"
            >
              Ajouter un ouvrage
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="w-full h-full min-h-[280px] sm:min-h-[340px] lg:min-h-0 overflow-hidden rounded-sm border border-[#E4E0D8] dark:border-[#2A2825] bg-[#EBE8E1] dark:bg-[#1D1C1A]">
            <img
              src={HERO_IMAGE}
              alt="Table de lecture lumineuse avec deux livres reliés en lin"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Bandeau de statistiques pleine largeur sous le hero */}
      <section
        aria-label="Synthèse de la bibliothèque"
        className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E4E0D8] dark:border-[#2A2825] divide-y lg:divide-y-0 lg:divide-x divide-[#E4E0D8] dark:divide-[#2A2825]"
      >
        <div className="py-6 px-4 lg:pl-0">
          <p className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
            Ouvrages enregistrés
          </p>
          <p className="font-serif text-3xl font-medium text-[#1A1918] dark:text-[#F3F1ED] tabular-nums">
            {stats.total}
          </p>
        </div>

        <div className="py-6 px-4">
          <p className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
            Livres lus
          </p>
          <p className="font-serif text-3xl font-medium text-[#1A1918] dark:text-[#F3F1ED] tabular-nums">
            {stats.read}
          </p>
        </div>

        <div className="py-6 px-4 lg:pl-6">
          <p className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
            Pages parcourues
          </p>
          <p className="font-serif text-3xl font-medium text-[#1A1918] dark:text-[#F3F1ED] tabular-nums">
            {stats.pagesRead.toLocaleString('fr-FR')}
          </p>
        </div>

        <div className="py-6 px-4 lg:pl-6">
          <p className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
            Note moyenne
          </p>
          <p className="font-serif text-3xl font-medium text-[#1A1918] dark:text-[#F3F1ED] tabular-nums">
            {stats.averageRating !== null
              ? `${stats.averageRating.toFixed(1)} / 5`
              : '—'}
          </p>
        </div>
      </section>

      {/* Sélection éditoriale */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1.5">
              Sélection de la bibliothèque
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#1A1918] dark:text-[#F3F1ED]">
              Ouvrages à retrouver
            </h2>
          </div>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A5F] dark:text-[#6B9BD2] hover:underline whitespace-nowrap"
          >
            <span>Voir tout le catalogue</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="space-y-3 animate-pulse">
                <div className="aspect-[3/4] w-full rounded-sm bg-[#EAE6DE] dark:bg-[#23211E]" />
                <div className="h-3 w-20 bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
                <div className="h-5 w-3/4 bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
              </div>
            ))}
          </div>
        ) : error ? (
          <EmptyState
            title="Chargement impossible"
            description={error}
            action={
              <button
                type="button"
                onClick={() => void refreshBooks()}
                className="px-5 py-2.5 text-sm font-medium rounded-md bg-[#1E3A5F] text-white cursor-pointer"
              >
                Réessayer
              </button>
            }
          />
        ) : featuredBooks.length === 0 ? (
          <EmptyState
            title="Votre bibliothèque est encore vide"
            description="Ajoutez un premier ouvrage pour commencer votre collection personnelle."
            action={
              <Link
                to="/ajouter"
                className="px-5 py-2.5 text-sm font-medium rounded-md bg-[#1E3A5F] text-white"
              >
                Ajouter un livre
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                isFavorite={isFavorite(book.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
