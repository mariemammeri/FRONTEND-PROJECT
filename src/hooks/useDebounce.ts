import { useEffect, useState } from 'react';

/**
 * Custom hook retardant la mise à jour d'une valeur (ex: champ de recherche).
 * Évite de recalculer les filtres à chaque frappe clavier.
 */
export function useDebounce<T>(value: T, delayMs: number = 220): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
