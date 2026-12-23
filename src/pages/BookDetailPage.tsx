import { ArrowLeft, Bookmark, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookCover } from '@/src/components/BookCover';
import { Button } from '@/src/components/Button';
import { EmptyState } from '@/src/components/EmptyState';
import { Modal } from '@/src/components/Modal';
import { RatingInput } from '@/src/components/RatingInput';
import { useLibrary } from '@/src/context/LibraryContext';
import { bookService } from '@/src/services/bookService';
import { BOOK_STATUS_LABELS, type Book, type BookStatus } from '@/src/types/book';

const STATUS_CHOICES: BookStatus[] = ['to-read', 'reading', 'read'];

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { books, isFavorite, toggleFavorite, updateBook, deleteBook } =
    useLibrary();

  const bookFromContext = books.find((item) => item.id === id) ?? null;
  const [fetchedBook, setFetchedBook] = useState<Book | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(!bookFromContext);
  const [notFound, setNotFound] = useState<boolean>(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const book = bookFromContext ?? fetchedBook;

  // Fallback GET /api/books/:id si la page est rechargée directement
  useEffect(() => {
    if (!id) {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    if (bookFromContext) {
      setIsLoading(false);
      setNotFound(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    bookService
      .getById(id)
      .then((data) => {
        if (!cancelled) {
          setFetchedBook(data);
          setNotFound(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setNotFound(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id, bookFromContext]);

  const handleStatusChange = async (newStatus: BookStatus) => {
    if (!book || book.status === newStatus) return;
    await updateBook(book.id, { status: newStatus });
  };

  const handleRatingChange = async (newRating: number) => {
    if (!book) return;
    await updateBook(book.id, { rating: newRating });
  };

  const handleConfirmDelete = async () => {
    if (!book) return;
    setIsDeleting(true);
    try {
      await deleteBook(book.id);
      navigate('/catalogue');
    } finally {
      setIsDeleting(false);
      setDeleteModalOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 animate-pulse">
        <div className="md:col-span-4 aspect-[3/4] bg-[#EAE6DE] dark:bg-[#23211E] rounded-sm" />
        <div className="md:col-span-8 space-y-4">
          <div className="h-4 w-32 bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
          <div className="h-10 w-3/4 bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
          <div className="h-24 w-full bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
        </div>
      </div>
    );
  }

  if (notFound || !book) {
    return (
      <EmptyState
        title="Ouvrage introuvable"
        description="Ce livre n'existe pas ou a été retiré de votre bibliothèque."
        action={
          <Link to="/catalogue">
            <Button variant="primary">Retour au catalogue</Button>
          </Link>
        }
      />
    );
  }

  const favorite = isFavorite(book.id);

  return (
    <div className="space-y-10">
      <Link
        to="/catalogue"
        className="inline-flex items-center gap-2 text-sm text-[#666058] hover:text-[#1A1918] dark:text-[#A8A29A] dark:hover:text-[#F3F1ED] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Retour au catalogue</span>
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Colonne couverture */}
        <div className="md:col-span-4 max-w-xs md:max-w-none w-full mx-auto md:mx-0">
          <BookCover book={book} />
        </div>

        {/* Colonne fiche éditoriale */}
        <div className="md:col-span-8 space-y-8">
          <div className="space-y-3 border-b border-[#E4E0D8] dark:border-[#2A2825] pb-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#666058] dark:text-[#A8A29A]">
              <span>{book.genre}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{book.year}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{book.pages} pages</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium leading-tight text-[#1A1918] dark:text-[#F3F1ED]">
              {book.title}
            </h1>

            <p className="text-lg text-[#57524A] dark:text-[#B8B2A9]">
              {book.author}
            </p>
          </div>

          {/* Contrôles rapides de lecture */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <p className="text-xs text-[#666058] dark:text-[#A8A29A]">
                Statut de lecture
              </p>
              <div
                role="group"
                aria-label="Modifier le statut de lecture"
                className="inline-flex items-center gap-1 p-1 rounded-md bg-[#EFECE6] dark:bg-[#1F1E1B]"
              >
                {STATUS_CHOICES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={book.status === status}
                    onClick={() => void handleStatusChange(status)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
                      book.status === status
                        ? 'bg-white text-[#1A1918] shadow-xs dark:bg-[#312F2B] dark:text-[#F3F1ED]'
                        : 'text-[#666058] hover:text-[#1A1918] dark:text-[#A8A29A] dark:hover:text-[#F3F1ED]'
                    }`}
                  >
                    {BOOK_STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-[#666058] dark:text-[#A8A29A]">
                Votre note
              </p>
              <RatingInput value={book.rating} onChange={(r) => void handleRatingChange(r)} />
            </div>
          </div>

          {/* Résumé éditorial */}
          <section className="space-y-3 max-w-2xl">
            <h2 className="font-serif text-xl font-medium text-[#1A1918] dark:text-[#F3F1ED]">
              Résumé
            </h2>
            <p className="text-base leading-relaxed text-[#3E3A34] dark:text-[#CFC9C0]">
              {book.summary}
            </p>
          </section>

          {/* Notes personnelles */}
          {book.notes && (
            <section className="space-y-2 max-w-2xl pt-6 border-t border-[#E4E0D8] dark:border-[#2A2825]">
              <h2 className="font-serif text-xl font-medium text-[#1A1918] dark:text-[#F3F1ED]">
                Notes de lecture
              </h2>
              <p className="text-sm leading-relaxed text-[#57524A] dark:text-[#B8B2A9] italic font-serif">
                « {book.notes} »
              </p>
            </section>
          )}

          {/* Métadonnées façon fiche d'inventaire */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-6 border-t border-[#E4E0D8] dark:border-[#2A2825] text-sm">
            <div>
              <dt className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
                Genre
              </dt>
              <dd className="text-[#1A1918] dark:text-[#F3F1ED]">{book.genre}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
                Publication
              </dt>
              <dd className="text-[#1A1918] dark:text-[#F3F1ED] tabular-nums">
                {book.year}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
                Volume
              </dt>
              <dd className="text-[#1A1918] dark:text-[#F3F1ED] tabular-nums">
                {book.pages} pages
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1">
                Ajouté le
              </dt>
              <dd className="text-[#1A1918] dark:text-[#F3F1ED] tabular-nums">
                {new Date(book.addedAt).toLocaleDateString('fr-FR')}
              </dd>
            </div>
          </dl>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-4">
            <Button
              variant={favorite ? 'primary' : 'secondary'}
              onClick={() => toggleFavorite(book.id)}
            >
              <Bookmark
                className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{favorite ? 'Dans vos favoris' : 'Ajouter aux favoris'}</span>
            </Button>

            <Link to={`/modifier/${book.id}`}>
              <Button variant="secondary">
                <Pencil className="w-4 h-4" aria-hidden="true" />
                <span>Modifier</span>
              </Button>
            </Link>

            <Button variant="ghost" onClick={() => setDeleteModalOpen(true)}>
              <Trash2 className="w-4 h-4 text-[#8B2635] dark:text-[#E07A88]" aria-hidden="true" />
              <span className="text-[#8B2635] dark:text-[#E07A88]">Supprimer</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Modale réutilisable par composition */}
      <Modal
        isOpen={deleteModalOpen}
        title="Supprimer cet ouvrage ?"
        onClose={() => setDeleteModalOpen(false)}
      >
        <p className="text-sm text-[#57524A] dark:text-[#B8B2A9] leading-relaxed mb-6">
          Vous êtes sur le point de retirer <strong>{book.title}</strong> de votre
          bibliothèque. Cette action est définitive.
        </p>
        <div className="flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={() => setDeleteModalOpen(false)}>
            Annuler
          </Button>
          <Button
            variant="danger"
            disabled={isDeleting}
            onClick={() => void handleConfirmDelete()}
          >
            {isDeleting ? 'Suppression...' : 'Confirmer'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
