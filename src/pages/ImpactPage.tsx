import { useFridge } from '@/src/context/FridgeContext';
import type { ImpactAction } from '@/src/types/fridge';

const ACTION_META: Record<ImpactAction, { label: string; className: string }> = {
  saved: {
    label: 'Consommé',
    className: 'text-[#1E4D3B] dark:text-[#6FB596]',
  },
  cooked: {
    label: 'Cuisiné',
    className: 'text-[#1E4D3B] dark:text-[#6FB596]',
  },
  wasted: {
    label: 'Jeté',
    className: 'text-[#8F2430] dark:text-[#F28B95]',
  },
};

export function ImpactPage() {
  const { stats, impactLog } = useFridge();

  return (
    <div className="space-y-14">
      <div className="space-y-1.5 border-b border-[#E2E6E1] dark:border-[#262C28] pb-6">
        <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1]">
          Suivi écologique & économique
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium">
          Bilan anti-gaspi
        </h1>
      </div>

      {/* Indicateurs globaux */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-8 border-b border-[#E2E6E1] dark:border-[#262C28] pb-10">
        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Taux anti-gaspi
          </p>
          <p className="font-serif text-3xl font-medium text-[#1E4D3B] dark:text-[#6FB596] tabular-nums">
            {stats.antiWasteRate} %
          </p>
        </div>

        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Économies réalisées
          </p>
          <p className="font-serif text-3xl font-medium tabular-nums">
            {stats.savedEur.toFixed(2)} €
          </p>
        </div>

        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Aliments & repas sauvés
          </p>
          <p className="font-serif text-3xl font-medium tabular-nums">
            {stats.savedCount + stats.cookedCount}
          </p>
        </div>

        <div>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] mb-1">
            Pertes enregistrées
          </p>
          <p className="font-serif text-3xl font-medium text-[#8F2430] dark:text-[#F28B95] tabular-nums">
            {stats.wastedEur.toFixed(2)} €
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Répartition du stock */}
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-serif text-2xl font-medium">
            Contenu actuel par catégorie
          </h2>
          {stats.categoryBreakdown.length === 0 ? (
            <p className="text-sm text-[#5F6661] dark:text-[#9FA8A1]">
              Votre frigo est actuellement vide.
            </p>
          ) : (
            <div className="space-y-4">
              {stats.categoryBreakdown.map((row) => (
                <div key={row.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm tabular-nums">
                    <span>{row.category}</span>
                    <span className="text-xs text-[#5F6661] dark:text-[#9FA8A1]">
                      {row.count} · {row.percentage} %
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#ECEFEA] dark:bg-[#222924] overflow-hidden rounded-sm">
                    <div
                      className="h-full bg-[#1E4D3B] dark:bg-[#6FB596]"
                      style={{ width: `${row.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Historique */}
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-serif text-2xl font-medium">
            Historique récent ({impactLog.length})
          </h2>
          {impactLog.length === 0 ? (
            <p className="text-sm text-[#5F6661] dark:text-[#9FA8A1]">
              Aucune action enregistrée pour le moment.
            </p>
          ) : (
            <ul className="divide-y divide-[#E2E6E1] dark:divide-[#262C28]">
              {impactLog.map((entry) => {
                const meta = ACTION_META[entry.action];
                return (
                  <li
                    key={entry.id}
                    className="py-3.5 flex items-center justify-between gap-4 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">{entry.label}</p>
                      <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] tabular-nums">
                        {new Date(`${entry.date}T00:00:00`).toLocaleDateString('fr-FR')}
                        {' · '}
                        <span className={`font-medium ${meta.className}`}>
                          {meta.label}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`text-sm font-medium tabular-nums shrink-0 ${meta.className}`}
                    >
                      {entry.action === 'wasted' ? '-' : '+'}
                      {entry.valueEur.toFixed(2)} €
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
