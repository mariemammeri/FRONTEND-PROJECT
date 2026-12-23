import { ArrowLeft } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '@/src/components/Button';
import { useFridge } from '@/src/context/FridgeContext';
import { ApiValidationError } from '@/src/services/fridgeService';
import {
  FOOD_CATEGORIES,
  FOOD_UNITS,
  STORAGE_ZONES,
  addDaysISO,
  type FoodCategory,
  type FoodUnit,
  type FridgeItemFormData,
  type StorageZone,
} from '@/src/types/fridge';

type FormErrors = Partial<Record<keyof FridgeItemFormData | 'global', string>>;

function validateForm(values: FridgeItemFormData): FormErrors {
  const errors: FormErrors = {};
  if (values.name.trim().length < 2) {
    errors.name = 'Le nom doit contenir au moins 2 caractères.';
  }
  const qty = Number(values.quantity);
  if (!values.quantity.trim() || !Number.isFinite(qty) || qty <= 0 || qty > 10000) {
    errors.quantity = 'Indiquez une quantité valide (supérieure à 0).';
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.expiryDate)) {
    errors.expiryDate = 'Choisissez une date de péremption valide.';
  }
  const price = Number(values.estimatedPrice);
  if (
    values.estimatedPrice.trim() === '' ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 500
  ) {
    errors.estimatedPrice = 'Indiquez un prix estimé entre 0 et 500 €.';
  }
  return errors;
}

export function ItemFormPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { items, addItem, updateItem } = useFridge();

  const prefillName = searchParams.get('nom') ?? '';

  const [form, setForm] = useState<FridgeItemFormData>({
    name: prefillName,
    category: 'Légumes',
    zone: 'Réfrigérateur',
    quantity: '1',
    unit: 'pièce(s)',
    expiryDate: addDaysISO(5),
    estimatedPrice: '2.50',
    note: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameRef = useRef<HTMLInputElement | null>(null);
  const quantityRef = useRef<HTMLInputElement | null>(null);
  const dateRef = useRef<HTMLInputElement | null>(null);
  const priceRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isEditMode || !id) return;
    const existing = items.find((it) => it.id === id);
    if (existing) {
      setForm({
        name: existing.name,
        category: existing.category,
        zone: existing.zone,
        quantity: String(existing.quantity),
        unit: existing.unit,
        expiryDate: existing.expiryDate,
        estimatedPrice: String(existing.estimatedPrice),
        note: existing.note,
      });
    }
  }, [isEditMode, id, items]);

  const updateField = <K extends keyof FridgeItemFormData>(
    key: K,
    value: FridgeItemFormData[K],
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

  const focusFirstError = (errs: FormErrors) => {
    if (errs.name) nameRef.current?.focus();
    else if (errs.quantity) quantityRef.current?.focus();
    else if (errs.expiryDate) dateRef.current?.focus();
    else if (errs.estimatedPrice) priceRef.current?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      focusFirstError(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});
    try {
      if (isEditMode && id) {
        await updateItem(id, form);
      } else {
        await addItem(form);
      }
      navigate('/frigo');
    } catch (err) {
      if (err instanceof ApiValidationError) {
        setErrors(err.fieldErrors as FormErrors);
        focusFirstError(err.fieldErrors as FormErrors);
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
    'w-full rounded-md text-sm px-3.5 py-2.5 bg-white dark:bg-[#191E1B] border text-[#191C1A] dark:text-[#F1F4F0] placeholder:text-[#7C847E] focus:outline-none transition-colors';
  const normalBorder =
    'border-[#D8DDD7] dark:border-[#2E3530] focus:border-[#1E4D3B] dark:focus:border-[#6FB596]';
  const errorBorder = 'border-[#8F2430] dark:border-[#F28B95]';

  return (
    <div className="max-w-2xl space-y-8">
      <div className="space-y-4">
        <Link
          to="/frigo"
          className="inline-flex items-center gap-2 text-sm text-[#5F6661] hover:text-[#191C1A] dark:text-[#9FA8A1] dark:hover:text-[#F1F4F0]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Retour à mon frigo</span>
        </Link>

        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            {isEditMode ? 'Modification' : 'Nouvel aliment'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium">
            {isEditMode ? 'Modifier l’aliment' : 'Ajouter un aliment'}
          </h1>
        </div>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
        {errors.global && (
          <div
            role="alert"
            className="p-4 rounded-md border border-[#8F2430]/40 bg-[#8F2430]/5 text-sm text-[#8F2430] dark:text-[#F28B95]"
          >
            {errors.global}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="it-name" className="block text-sm font-medium">
            Nom de l’aliment *
          </label>
          <input
            ref={nameRef}
            id="it-name"
            type="text"
            value={form.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="Ex. Courgettes, Yaourts nature, Pain complet..."
            className={`${inputBase} ${errors.name ? errorBorder : normalBorder}`}
          />
          {errors.name && (
            <p className="text-xs text-[#8F2430] dark:text-[#F28B95]">{errors.name}</p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="it-category" className="block text-sm font-medium">
              Catégorie
            </label>
            <select
              id="it-category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value as FoodCategory)}
              className={`${inputBase} ${normalBorder} cursor-pointer`}
            >
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="it-zone" className="block text-sm font-medium">
              Zone de rangement
            </label>
            <select
              id="it-zone"
              value={form.zone}
              onChange={(e) => updateField('zone', e.target.value as StorageZone)}
              className={`${inputBase} ${normalBorder} cursor-pointer`}
            >
              {STORAGE_ZONES.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="space-y-1.5">
            <label htmlFor="it-qty" className="block text-sm font-medium">
              Quantité *
            </label>
            <input
              ref={quantityRef}
              id="it-qty"
              type="number"
              step="any"
              value={form.quantity}
              onChange={(e) => updateField('quantity', e.target.value)}
              className={`${inputBase} tabular-nums ${errors.quantity ? errorBorder : normalBorder}`}
            />
            {errors.quantity && (
              <p className="text-xs text-[#8F2430] dark:text-[#F28B95]">{errors.quantity}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="it-unit" className="block text-sm font-medium">
              Unité
            </label>
            <select
              id="it-unit"
              value={form.unit}
              onChange={(e) => updateField('unit', e.target.value as FoodUnit)}
              className={`${inputBase} ${normalBorder} cursor-pointer`}
            >
              {FOOD_UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="it-price" className="block text-sm font-medium">
              Prix estimé (€) *
            </label>
            <input
              ref={priceRef}
              id="it-price"
              type="number"
              step="0.1"
              value={form.estimatedPrice}
              onChange={(e) => updateField('estimatedPrice', e.target.value)}
              className={`${inputBase} tabular-nums ${errors.estimatedPrice ? errorBorder : normalBorder}`}
            />
            {errors.estimatedPrice && (
              <p className="text-xs text-[#8F2430] dark:text-[#F28B95]">
                {errors.estimatedPrice}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="it-date" className="block text-sm font-medium">
            Date de péremption *
          </label>
          <input
            ref={dateRef}
            id="it-date"
            type="date"
            value={form.expiryDate}
            onChange={(e) => updateField('expiryDate', e.target.value)}
            className={`${inputBase} tabular-nums ${errors.expiryDate ? errorBorder : normalBorder}`}
          />
          {errors.expiryDate && (
            <p className="text-xs text-[#8F2430] dark:text-[#F28B95]">{errors.expiryDate}</p>
          )}

          {/* Raccourcis pratiques de date */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              { label: 'Aujourd’hui', offset: 0 },
              { label: 'Demain', offset: 1 },
              { label: '+3 jours', offset: 3 },
              { label: '+7 jours', offset: 7 },
              { label: '+14 jours', offset: 14 },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => updateField('expiryDate', addDaysISO(preset.offset))}
                className="px-3 py-1 text-xs rounded-sm border border-[#D8DDD7] dark:border-[#2E3530] text-[#49504B] dark:text-[#B8C1BA] hover:border-[#1E4D3B] hover:text-[#1E4D3B] dark:hover:border-[#6FB596] dark:hover:text-[#6FB596] cursor-pointer transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="it-note" className="block text-sm font-medium">
            Remarque (optionnelle)
          </label>
          <textarea
            id="it-note"
            rows={2}
            value={form.note}
            onChange={(e) => updateField('note', e.target.value)}
            placeholder="Ex. Paquet entamé, à cuire avant le week-end..."
            className={`${inputBase} resize-y leading-relaxed ${normalBorder}`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-[#E2E6E1] dark:border-[#262C28]">
          <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
            {isSubmitting
              ? 'Enregistrement...'
              : isEditMode
                ? 'Enregistrer les modifications'
                : 'Ajouter au frigo'}
          </Button>
          <Link to="/frigo">
            <Button variant="secondary" size="lg">
              Annuler
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
