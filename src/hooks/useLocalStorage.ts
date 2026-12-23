import { useEffect, useState } from 'react';

/**
 * Custom hook permettant de synchroniser un état React avec localStorage.
 * Utilisé pour conserver le thème (clair/sombre) et les livres favoris.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore les erreurs de quota ou navigation privée
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue] as const;
}
