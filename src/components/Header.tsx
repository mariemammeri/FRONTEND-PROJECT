import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/frigo', label: 'Mon frigo', end: false },
  { to: '/recettes', label: 'Recettes', end: false },
  { to: '/courses', label: 'Courses', end: false },
  { to: '/bilan', label: 'Bilan', end: false },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
      isActive
        ? 'border-[#1E4D3B] text-[#191C1A] dark:border-[#6FB596] dark:text-[#F1F4F0]'
        : 'border-transparent text-[#5F6661] hover:text-[#191C1A] hover:border-[#C5CCC4] dark:text-[#9FA8A1] dark:hover:text-[#F1F4F0] dark:hover:border-[#424A44]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#F8F9F7]/95 dark:bg-[#131715]/95 backdrop-blur-sm border-b border-[#E2E6E1] dark:border-[#262C28]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1 : Marque */}
        <Link
          to="/"
          className="font-serif text-2xl font-medium tracking-tight text-[#191C1A] dark:text-[#F1F4F0] whitespace-nowrap shrink-0"
        >
          FrigoZéro
        </Link>

        {/* Zone 2 : Navigation principale */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3 : Action principale */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/ajouter"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium rounded-md bg-[#1E4D3B] text-white hover:bg-[#163A2C] dark:bg-[#6FB596] dark:text-[#121614] dark:hover:bg-[#82C3A6] transition-colors whitespace-nowrap shrink-0"
          >
            Ajouter un aliment
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#191C1A] dark:text-[#F1F4F0] hover:bg-[#ECF0EB] dark:hover:bg-[#222824] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[#E2E6E1] dark:border-[#262C28] bg-[#F8F9F7] dark:bg-[#131715]">
          <nav
            aria-label="Navigation mobile"
            className="max-w-6xl mx-auto px-6 py-4 flex flex-col gap-3"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `py-2 text-base font-medium transition-colors ${
                    isActive
                      ? 'text-[#1E4D3B] dark:text-[#6FB596]'
                      : 'text-[#49504B] dark:text-[#C1C8C2]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/ajouter"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-md bg-[#1E4D3B] text-white dark:bg-[#6FB596] dark:text-[#121614]"
            >
              Ajouter un aliment
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
