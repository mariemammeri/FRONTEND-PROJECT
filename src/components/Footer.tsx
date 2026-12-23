import { Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFridge } from '@/src/context/FridgeContext';

export function Footer() {
  const { theme, toggleTheme, stats } = useFridge();

  return (
    <footer className="border-t border-[#E2E6E1] dark:border-[#262C28] mt-20">
      <div className="max-w-6xl mx-auto px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <p className="font-serif text-lg text-[#191C1A] dark:text-[#F1F4F0]">
            FrigoZéro
          </p>
          <p className="text-xs text-[#5F6661] dark:text-[#9FA8A1] tabular-nums">
            Anti-gaspi au quotidien · {stats.totalItems} aliments suivis
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#5F6661] dark:text-[#9FA8A1]">
          <Link to="/" className="hover:text-[#191C1A] dark:hover:text-[#F1F4F0] whitespace-nowrap">
            Accueil
          </Link>
          <Link to="/frigo" className="hover:text-[#191C1A] dark:hover:text-[#F1F4F0] whitespace-nowrap">
            Mon frigo
          </Link>
          <Link to="/recettes" className="hover:text-[#191C1A] dark:hover:text-[#F1F4F0] whitespace-nowrap">
            Recettes
          </Link>
          <Link to="/courses" className="hover:text-[#191C1A] dark:hover:text-[#F1F4F0] whitespace-nowrap">
            Courses
          </Link>
          <Link to="/bilan" className="hover:text-[#191C1A] dark:hover:text-[#F1F4F0] whitespace-nowrap">
            Bilan
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-[#E2E6E1] dark:border-[#2C332E] text-[#191C1A] dark:text-[#F1F4F0] hover:border-[#1E4D3B] dark:hover:border-[#6FB596] transition-colors cursor-pointer whitespace-nowrap"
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
