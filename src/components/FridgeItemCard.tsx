import { Check, Pencil, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatExpiryLabel,
  getDaysUntilExpiry,
  getUrgencyLevel,
  getUrgencyMeta,
  type FridgeItem,
} from '@/src/types/fridge';

interface FridgeItemCardProps {
  item: FridgeItem;
  onConsume: (id: string) => void;
  onWaste: (id: string) => void;
  onRequestDelete: (item: FridgeItem) => void;
  compact?: boolean;
}

/**
 * Carte d'aliment réutilisable :
 * - Parent → Enfant : item, compact
 * - Enfant → Parent : onConsume, onWaste, onRequestDelete
 */
export function FridgeItemCard({
  item,
  onConsume,
  onWaste,
  onRequestDelete,
  compact = false,
}: FridgeItemCardProps) {
  const urgency = getUrgencyLevel(item.expiryDate);
  const meta = getUrgencyMeta(urgency);
  const days = getDaysUntilExpiry(item.expiryDate);
  const expiryLabel = formatExpiryLabel(item.expiryDate);

  // Jauge visuelle inversée : plus la date est proche, plus la barre est pleine
  const urgencyProgress =
    days <= 0 ? 100 : days >= 10 ? 18 : Math.round(((10 - days) / 10) * 100);

  return (
    <article className="bg-white dark:bg-[#191E1B] border border-[#E2E6E1] dark:border-[#262C28] rounded-md p-5 flex flex-col h-full">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0">
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] truncate mb-0.5">
            {item.category} · {item.zone}
          </p>
          <h3 className="font-serif text-lg font-medium leading-snug text-[#191C1A] dark:text-[#F1F4F0] truncate">
            {item.name}
          </h3>
        </div>

        <span
          className={`text-xs font-semibold shrink-0 whitespace-nowrap ${meta.textClass}`}
        >
          {meta.label}
        </span>
      </div>

      <p className="text-sm text-[#49504B] dark:text-[#C1C8C2] tabular-nums mb-3">
        {item.quantity} {item.unit}
        <span className="text-[#B3BBB3] dark:text-[#424A44]" aria-hidden="true">
          {' · '}
        </span>
        {item.estimatedPrice.toFixed(2)} €
      </p>

      {/* Indicateur d'urgence textuel + barre sobre */}
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center justify-between text-xs tabular-nums">
          <span className={`font-medium ${meta.textClass}`}>{expiryLabel}</span>
          <span className="text-[#5F6661] dark:text-[#9FA8A1]">
            {new Date(`${item.expiryDate}T00:00:00`).toLocaleDateString('fr-FR')}
          </span>
        </div>
        <div className="h-1 w-full bg-[#ECEFEA] dark:bg-[#252C27] overflow-hidden rounded-full">
          <div
            className={`h-full transition-all duration-200 ${meta.barClass}`}
            style={{ width: `${urgencyProgress}%` }}
          />
        </div>
      </div>

      {!compact && item.note && (
        <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] italic mb-4 line-clamp-2">
          {item.note}
        </p>
      )}

      {/* Actions */}
      <div className="mt-auto pt-3 border-t border-[#ECEFEA] dark:border-[#242B26] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onConsume(item.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-sm bg-[#1E4D3B] text-white hover:bg-[#163A2C] dark:bg-[#6FB596] dark:text-[#121614] dark:hover:bg-[#82C3A6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Consommé</span>
          </button>

          {!compact && (
            <button
              type="button"
              onClick={() => onWaste(item.id)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-sm border border-[#DCE1DB] text-[#5F6661] hover:border-[#8F2430] hover:text-[#8F2430] dark:border-[#323A34] dark:text-[#9FA8A1] dark:hover:border-[#F28B95] dark:hover:text-[#F28B95] transition-colors cursor-pointer whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Jeté</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Link
            to={`/modifier/${item.id}`}
            aria-label={`Modifier ${item.name}`}
            className="p-1.5 rounded-sm text-[#5F6661] hover:text-[#191C1A] hover:bg-[#ECF0EB] dark:text-[#9FA8A1] dark:hover:text-[#F1F4F0] dark:hover:bg-[#222824] transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => onRequestDelete(item)}
            aria-label={`Supprimer ${item.name}`}
            className="p-1.5 rounded-sm text-[#5F6661] hover:text-[#8F2430] hover:bg-[#F7ECEE] dark:text-[#9FA8A1] dark:hover:text-[#F28B95] dark:hover:bg-[#2D1F22] transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
