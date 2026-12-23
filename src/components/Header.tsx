import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/catalogue', label: 'Catalogue', end: false },
  { to: '/favoris', label: 'Favoris', end: false },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
      isActive
        ? 'border-[#1E3A5F] text-[#1A1918] dark:border-[#6B9BD2] dark:text-[#F3F1ED]'
        : 'border-transparent text-[#666058] hover:text-[#1A1918] hover:border-[#C8C2B9] dark:text-[#A8A29A] dark:hover:text-[#F3F1ED] dark:hover:border-[#4A4742]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#F9F8F6]/95 dark:bg-[#141413]/95 backdrop-blur-sm border-b border-[#E4E0D8] dark:border-[#2A2825]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1 : Marque (un seul élément texte) */}
        <Link
          to="/"
          className="font-serif text-2xl font-medium tracking-tight text-[#1A1918] dark:text-[#F3F1ED] whitespace-nowrap shrink-0"
        >
          Folio
        </Link>

        {/* Zone 2 : Navigation principale (liens simples sans pilules) */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3 : Une seule action principale + bouton menu mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/ajouter"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium rounded-md bg-[#1E3A5F] text-white hover:bg-[#162B47] dark:bg-[#6B9BD2] dark:text-[#141413] dark:hover:bg-[#82AEE0] transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Ajouter un livre
          </Link>

          <button
            type="button"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-[#1A1918] dark:text-[#F3F1ED] hover:bg-[#EFECE6] dark:hover:bg-[#23211F] transition-colors cursor-pointer"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu déroulant mobile */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#E4E0D8] dark:border-[#2A2825] bg-[#F9F8F6] dark:bg-[#141413]">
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
                      ? 'text-[#1E3A5F] dark:text-[#6B9BD2]'
                      : 'text-[#4A453E] dark:text-[#C8C2B9]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/ajouter"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-md bg-[#1E3A5F] text-white dark:bg-[#6B9BD2] dark:text-[#141413]"
            >
              Ajouter un livre
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
