import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Star, Menu, X, Satellite } from 'lucide-react';

interface NavLink {
  path: string;
  label: string;
}

const NAV_LINKS: NavLink[] = [
  { path: '/', label: 'Inicio' },
  { path: '/explorer', label: 'Explorar' },
];

const Header: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full"
      style={{
        backgroundColor: 'rgba(10, 20, 40, 0.95)',
        borderBottom: '1px solid rgba(0, 217, 255, 0.2)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 no-underline group"
            aria-label="StarSight - Inicio"
          >
            <div
              className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 group-hover:scale-110"
              style={{ backgroundColor: 'rgba(0, 217, 255, 0.15)' }}
            >
              <Star
                size={18}
                style={{ color: '#00d9ff' }}
                fill="rgba(0, 217, 255, 0.4)"
                aria-hidden="true"
              />
            </div>
            <span
              className="font-display font-bold text-xl tracking-wide"
              style={{ color: '#00d9ff' }}
            >
              StarSight
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden sm:flex items-center gap-1" aria-label="Navegación principal">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 no-underline"
                style={{
                  color: isActive(link.path) ? '#00d9ff' : '#a0a0a0',
                  backgroundColor: isActive(link.path)
                    ? 'rgba(0, 217, 255, 0.1)'
                    : 'transparent',
                }}
                aria-current={isActive(link.path) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/explorer"
              className="ml-2 px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all duration-200 no-underline hover:brightness-110"
              style={{
                backgroundColor: '#00d9ff',
                color: '#0a1428',
              }}
            >
              <Satellite size={16} aria-hidden="true" />
              Predecir
            </Link>
          </nav>

          {/* Mobile hamburger */}
          <button
            className="sm:hidden flex items-center justify-center w-10 h-10 rounded-lg transition-colors duration-200"
            style={{ color: '#e0e0e0' }}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <div
          className="sm:hidden fade-enter border-t"
          style={{
            backgroundColor: 'rgba(10, 20, 40, 0.98)',
            borderColor: 'rgba(0, 217, 255, 0.15)',
          }}
        >
          <nav className="px-4 py-3 flex flex-col gap-1" aria-label="Menú móvil">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 no-underline"
                style={{
                  color: isActive(link.path) ? '#00d9ff' : '#e0e0e0',
                  backgroundColor: isActive(link.path)
                    ? 'rgba(0, 217, 255, 0.1)'
                    : 'transparent',
                }}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive(link.path) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/explorer"
              className="mt-2 px-4 py-3 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all duration-200 no-underline"
              style={{ backgroundColor: '#00d9ff', color: '#0a1428' }}
              onClick={() => setMenuOpen(false)}
            >
              <Satellite size={16} aria-hidden="true" />
              Predecir Visibilidad
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
