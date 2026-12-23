import { Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLibrary } from '@/src/context/LibraryContext';

export function Footer() {
  const { theme, toggleTheme, stats } = useLibrary();

  return (
    <footer className="border-t border-[#E4E0D8] dark:border-[#2A2825] mt-20">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="font-serif text-lg text-[#1A1918] dark:text-[#F3F1ED]">
            Folio
          </p>
          <p className="text-xs text-[#666058] dark:text-[#A8A29A] tabular-nums">
            Bibliothèque personnelle · {stats.total} ouvrages enregistrés
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#666058] dark:text-[#A8A29A]">
          <Link
            to="/"
            className="hover:text-[#1A1918] dark:hover:text-[#F3F1ED] transition-colors whitespace-nowrap"
          >
            Accueil
          </Link>
          <Link
            to="/catalogue"
            className="hover:text-[#1A1918] dark:hover:text-[#F3F1ED] transition-colors whitespace-nowrap"
          >
            Catalogue
          </Link>
          <Link
            to="/favoris"
            className="hover:text-[#1A1918] dark:hover:text-[#F3F1ED] transition-colors whitespace-nowrap"
          >
            Favoris
          </Link>
          <Link
            to="/ajouter"
            className="hover:text-[#1A1918] dark:hover:text-[#F3F1ED] transition-colors whitespace-nowrap"
          >
            Ajouter
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#E4E0D8] dark:border-[#2E2C29] text-[#1A1918] dark:text-[#F3F1ED] hover:border-[#1E3A5F] dark:hover:border-[#6B9BD2] transition-colors cursor-pointer whitespace-nowrap"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mode sombre</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mode clair</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
