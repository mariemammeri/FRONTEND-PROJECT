import { ArrowLeft } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookCover } from '@/src/components/BookCover';
import { Button } from '@/src/components/Button';
import { RatingInput } from '@/src/components/RatingInput';
import { useLibrary } from '@/src/context/LibraryContext';
import { ApiValidationError, bookService } from '@/src/services/bookService';
import {
  BOOK_GENRES,
  BOOK_STATUS_LABELS,
  type BookFormData,
  type BookStatus,
} from '@/src/types/book';

type FormErrors = Partial<Record<keyof BookFormData | 'global', string>>;

const INITIAL_FORM: BookFormData = {
  title: '',
  author: '',
  genre: 'Roman',
  year: String(new Date().getFullYear()),
  pages: '',
  status: 'to-read',
  rating: null,
  summary: '',
  notes: '',
  coverUrl: '',
  coverTone: 'lapis',
};

const COVER_TONES: Array<{ value: BookFormData['coverTone']; label: string; swatch: string }> = [
  { value: 'lapis', label: 'Bleu lapis', swatch: 'bg-[#1E3A5F]' },
  { value: 'slate', label: 'Ardoise', swatch: 'bg-[#2C353D]' },
  { value: 'forest', label: 'Encre forêt', swatch: 'bg-[#243B32]' },
  { value: 'plum', label: 'Prune sobre', swatch: 'bg-[#3C2D39]' },
];

function validateForm(values: BookFormData): FormErrors {
  const errors: FormErrors = {};
  const maxYear = new Date().getFullYear() + 1;

  if (values.title.trim().length < 2) {
    errors.title = 'Le titre doit contenir au moins 2 caractères.';
  }
  if (values.author.trim().length < 2) {
    errors.author = "Le nom de l'auteur doit contenir au moins 2 caractères.";
  }
  if (!values.genre.trim()) {
    errors.genre = 'Veuillez sélectionner un genre.';
  }

  const parsedYear = Number(values.year);
  if (!values.year.trim() || !Number.isInteger(parsedYear) || parsedYear < 1450 || parsedYear > maxYear) {
    errors.year = `Indiquez une année valide entre 1450 et ${maxYear}.`;
  }

  const parsedPages = Number(values.pages);
  if (!values.pages.trim() || !Number.isInteger(parsedPages) || parsedPages < 10 || parsedPages > 5000) {
    errors.pages = 'Le nombre de pages doit être compris entre 10 et 5000.';
  }

  if (values.summary.trim().length < 20) {
    errors.summary = 'Le résumé doit contenir au moins 20 caractères.';
  }

  if (values.status === 'read' && values.rating === null) {
    errors.rating = 'Veuillez attribuer une note pour un livre marqué comme lu.';
  }

  const trimmedUrl = values.coverUrl.trim();
  if (trimmedUrl && !trimmedUrl.startsWith('/src/assets/')) {
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        errors.coverUrl = "L'adresse doit commencer par https:// ou http://.";
      }
    } catch {
      errors.coverUrl = "Veuillez saisir une URL d'image valide.";
    }
  }

  return errors;
}

export function BookFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { books, addBook, updateBook } = useLibrary();

  const [form, setForm] = useState<BookFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoadingBook, setIsLoadingBook] = useState<boolean>(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Refs pour placer le focus automatiquement sur le premier champ invalide
  const titleRef = useRef<HTMLInputElement | null>(null);
  const authorRef = useRef<HTMLInputElement | null>(null);
  const yearRef = useRef<HTMLInputElement | null>(null);
  const pagesRef = useRef<HTMLInputElement | null>(null);
  const summaryRef = useRef<HTMLTextAreaElement | null>(null);
  const coverUrlRef = useRef<HTMLInputElement | null>(null);

  // Pré-remplissage en mode modification
  useEffect(() => {
    if (!isEditMode || !id) {
      setIsLoadingBook(false);
      return;
    }

    const fromContext = books.find((item) => item.id === id);
    if (fromContext) {
      setForm({
        title: fromContext.title,
        author: fromContext.author,
        genre: fromContext.genre,
        year: String(fromContext.year),
        pages: String(fromContext.pages),
        status: fromContext.status,
        rating: fromContext.rating,
        summary: fromContext.summary,
        notes: fromContext.notes,
        coverUrl: fromContext.coverUrl,
        coverTone: fromContext.coverTone,
      });
      setIsLoadingBook(false);
      return;
    }

    let cancelled = false;
    bookService
      .getById(id)
      .then((book) => {
        if (!cancelled) {
          setForm({
            title: book.title,
            author: book.author,
            genre: book.genre,
            year: String(book.year),
            pages: String(book.pages),
            status: book.status,
            rating: book.rating,
            summary: book.summary,
            notes: book.notes,
            coverUrl: book.coverUrl,
            coverTone: book.coverTone,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setErrors({ global: "Impossible de charger l'ouvrage à modifier." });
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingBook(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, isEditMode, books]);

  const updateField = <K extends keyof BookFormData>(
    key: K,
    value: BookFormData[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const focusFirstInvalid = (validationErrors: FormErrors) => {
    if (validationErrors.title) titleRef.current?.focus();
    else if (validationErrors.author) authorRef.current?.focus();
    else if (validationErrors.year) yearRef.current?.focus();
    else if (validationErrors.pages) pagesRef.current?.focus();
    else if (validationErrors.summary) summaryRef.current?.focus();
    else if (validationErrors.coverUrl) coverUrlRef.current?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      focusFirstInvalid(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    try {
      if (isEditMode && id) {
        const updated = await updateBook(id, form);
        navigate(`/livres/${updated.id}`);
      } else {
        const created = await addBook(form);
        navigate(`/livres/${created.id}`);
      }
    } catch (err) {
      if (err instanceof ApiValidationError) {
        setErrors(err.fieldErrors as FormErrors);
        focusFirstInvalid(err.fieldErrors as FormErrors);
      } else {
        setErrors({
          global:
            err instanceof Error
              ? err.message
              : "Une erreur est survenue lors de l'enregistrement.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputBase =
    'w-full rounded-md text-sm px-3.5 py-2.5 bg-white dark:bg-[#1D1C1A] border text-[#1A1918] dark:text-[#F3F1ED] placeholder:text-[#8C857B] focus:outline-none transition-colors';
  const normalBorder =
    'border-[#DDD8CE] dark:border-[#32302C] focus:border-[#1E3A5F] dark:focus:border-[#6B9BD2]';
  const errorBorder = 'border-[#8B2635] dark:border-[#E07A88]';

  if (isLoadingBook) {
    return (
      <div className="max-w-3xl space-y-4 animate-pulse">
        <div className="h-8 w-56 bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
        <div className="h-64 w-full bg-[#EAE6DE] dark:bg-[#23211E] rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <Link
          to={isEditMode && id ? `/livres/${id}` : '/catalogue'}
          className="inline-flex items-center gap-2 text-sm text-[#666058] hover:text-[#1A1918] dark:text-[#A8A29A] dark:hover:text-[#F3F1ED] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{isEditMode ? 'Retour à la fiche' : 'Retour au catalogue'}</span>
        </Link>

        <div>
          <p className="text-xs text-[#666058] dark:text-[#A8A29A] mb-1.5">
            {isEditMode ? 'Modification' : 'Nouvel enregistrement'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1918] dark:text-[#F3F1ED]">
            {isEditMode ? 'Modifier l’ouvrage' : 'Ajouter un livre'}
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          noValidate
          className="lg:col-span-8 space-y-6"
        >
          {errors.global && (
            <div
              role="alert"
              className="p-4 rounded-md border border-[#8B2635]/40 bg-[#8B2635]/5 text-sm text-[#8B2635] dark:text-[#F29AA6]"
            >
              {errors.global}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label
                htmlFor="book-title"
                className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]"
              >
                Titre *
              </label>
              <input
                ref={titleRef}
                id="book-title"
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Ex. La Peste"
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? 'error-title' : undefined}
                className={`${inputBase} ${errors.title ? errorBorder : normalBorder}`}
              />
              {errors.title && (
                <p id="error-title" className="text-xs text-[#8B2635] dark:text-[#F29AA6]">
                  {errors.title}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="book-author"
                className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]"
              >
                Auteur *
              </label>
              <input
                ref={authorRef}
                id="book-author"
                type="text"
                value={form.author}
                onChange={(e) => updateField('author', e.target.value)}
                placeholder="Ex. Albert Camus"
                aria-invalid={Boolean(errors.author)}
                aria-describedby={errors.author ? 'error-author' : undefined}
                className={`${inputBase} ${errors.author ? errorBorder : normalBorder}`}
              />
              {errors.author && (
                <p id="error-author" className="text-xs text-[#8B2635] dark:text-[#F29AA6]">
                  {errors.author}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="space-y-1.5">
              <label
                htmlFor="book-genre"
                className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]"
              >
                Genre *
              </label>
              <select
                id="book-genre"
                value={form.genre}
                onChange={(e) => updateField('genre', e.target.value)}
                className={`${inputBase} ${normalBorder} cursor-pointer`}
              >
                {BOOK_GENRES.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="book-year"
                className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]"
              >
                Année *
              </label>
              <input
                ref={yearRef}
                id="book-year"
                type="number"
                inputMode="numeric"
                value={form.year}
                onChange={(e) => updateField('year', e.target.value)}
                placeholder="1947"
                aria-invalid={Boolean(errors.year)}
                className={`${inputBase} tabular-nums ${errors.year ? errorBorder : normalBorder}`}
              />
              {errors.year && (
                <p className="text-xs text-[#8B2635] dark:text-[#F29AA6]">
                  {errors.year}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="book-pages"
                className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]"
              >
                Pages *
              </label>
              <input
                ref={pagesRef}
                id="book-pages"
                type="number"
                inputMode="numeric"
                value={form.pages}
                onChange={(e) => updateField('pages', e.target.value)}
                placeholder="320"
                aria-invalid={Boolean(errors.pages)}
                className={`${inputBase} tabular-nums ${errors.pages ? errorBorder : normalBorder}`}
              />
              {errors.pages && (
                <p className="text-xs text-[#8B2635] dark:text-[#F29AA6]">
                  {errors.pages}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
            <div className="space-y-2">
              <span className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]">
                Statut de lecture
              </span>
              <div
                role="group"
                className="inline-flex items-center gap-1 p-1 rounded-md bg-[#EFECE6] dark:bg-[#1F1E1B]"
              >
                {(['to-read', 'reading', 'read'] as BookStatus[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    aria-pressed={form.status === status}
                    onClick={() => updateField('status', status)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
                      form.status === status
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
              <span className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]">
                Note {form.status === 'read' ? '*' : '(optionnel)'}
              </span>
              <RatingInput
                value={form.rating}
                onChange={(rating) => updateField('rating', rating)}
              />
              {errors.rating && (
                <p className="text-xs text-[#8B2635] dark:text-[#F29AA6]">
                  {errors.rating}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="book-summary"
                className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]"
              >
                Résumé *
              </label>
              <span className="text-xs text-[#666058] dark:text-[#A8A29A] tabular-nums">
                {form.summary.trim().length} caractères (min. 20)
              </span>
            </div>
            <textarea
              ref={summaryRef}
              id="book-summary"
              rows={4}
              value={form.summary}
              onChange={(e) => updateField('summary', e.target.value)}
              placeholder="Présentez en quelques lignes le sujet et l'atmosphère du livre..."
              aria-invalid={Boolean(errors.summary)}
              className={`${inputBase} resize-y leading-relaxed ${
                errors.summary ? errorBorder : normalBorder
              }`}
            />
            {errors.summary && (
              <p className="text-xs text-[#8B2635] dark:text-[#F29AA6]">
                {errors.summary}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="book-notes"
              className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]"
            >
              Notes personnelles (optionnel)
            </label>
            <textarea
              id="book-notes"
              rows={2}
              value={form.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Une citation, une impression ou une date de relecture..."
              className={`${inputBase} resize-y leading-relaxed ${normalBorder}`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5">
              <label
                htmlFor="book-cover-url"
                className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]"
              >
                Image de couverture (URL optionnelle)
              </label>
              <input
                ref={coverUrlRef}
                id="book-cover-url"
                type="url"
                value={form.coverUrl}
                onChange={(e) => updateField('coverUrl', e.target.value)}
                placeholder="https://..."
                aria-invalid={Boolean(errors.coverUrl)}
                className={`${inputBase} ${errors.coverUrl ? errorBorder : normalBorder}`}
              />
              {errors.coverUrl && (
                <p className="text-xs text-[#8B2635] dark:text-[#F29AA6]">
                  {errors.coverUrl}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-[#1A1918] dark:text-[#F3F1ED]">
                Teinte de reliure (si sans image)
              </span>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {COVER_TONES.map((tone) => (
                  <button
                    key={tone.value}
                    type="button"
                    onClick={() => updateField('coverTone', tone.value)}
                    aria-label={tone.label}
                    aria-pressed={form.coverTone === tone.value}
                    className={`w-8 h-8 rounded-full ${tone.swatch} cursor-pointer transition-transform ${
                      form.coverTone === tone.value
                        ? 'ring-2 ring-offset-2 ring-[#1E3A5F] dark:ring-[#6B9BD2] dark:ring-offset-[#141413] scale-105'
                        : 'opacity-75 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E4E0D8] dark:border-[#2A2825]">
            <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
              {isSubmitting
                ? 'Enregistrement...'
                : isEditMode
                  ? 'Enregistrer les modifications'
                  : 'Ajouter à la bibliothèque'}
            </Button>
            <Link to={isEditMode && id ? `/livres/${id}` : '/catalogue'}>
              <Button variant="secondary" size="lg">
                Annuler
              </Button>
            </Link>
          </div>
        </form>

        {/* Aperçu en direct de la couverture */}
        <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-24 max-w-[260px]">
          <p className="text-xs text-[#666058] dark:text-[#A8A29A]">
            Aperçu de la couverture
          </p>
          <BookCover
            book={{
              title: form.title.trim() || 'Titre de l’ouvrage',
              author: form.author.trim() || 'Nom de l’auteur',
              genre: form.genre || 'Genre',
              year: Number(form.year) || new Date().getFullYear(),
              coverUrl: form.coverUrl.trim(),
              coverTone: form.coverTone,
            }}
          />
        </aside>
      </div>
    </div>
  );
}
