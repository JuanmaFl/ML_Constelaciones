import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, User, MapPin, Heart, Star, Search } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface GeoResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeoResult[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchResults([]);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&limit=5&format=json`,
          { headers: { 'Accept-Language': 'es' } }
        );
        const data: GeoResult[] = await res.json();
        setSearchResults(data);
      } catch {
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 300);
  }, []);

  const selectCity = (result: GeoResult) => {
    const parts = result.display_name.split(',');
    const label = parts.slice(0, 2).join(',').trim();
    sessionStorage.setItem(
      'pendingLocation',
      JSON.stringify({ lat: parseFloat(result.lat), lon: parseFloat(result.lon), cityName: label })
    );
    setSearchQuery('');
    setSearchResults([]);
    navigate('/explorer');
  };

  const handleMyLocation = () => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        sessionStorage.setItem(
          'pendingLocation',
          JSON.stringify({ lat: pos.coords.latitude, lon: pos.coords.longitude, cityName: '' })
        );
        setGeoLoading(false);
        navigate('/explorer');
      },
      () => setGeoLoading(false)
    );
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/', label: 'Inicio' },
    { to: '/explorer', label: 'Explorar' },
  ];

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 border-b"
      style={{
        backgroundColor: 'rgba(10, 20, 40, 0.95)',
        borderColor: 'rgba(0, 217, 255, 0.2)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 flex-shrink-0"
            style={{ textDecoration: 'none' }}
          >
            <Star size={22} style={{ color: '#00d9ff' }} fill="rgba(0,217,255,0.2)" />
            <span className="font-poppins font-bold text-lg hidden sm:inline" style={{ color: '#e0e0e0' }}>
              StarSight
            </span>
          </Link>

          {/* City Search (desktop) */}
          <div className="hidden md:block flex-1 max-w-sm relative" ref={searchRef}>
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: '#a0a0a0' }}
              />
              <input
                type="text"
                placeholder="Buscar ciudad..."
                value={searchQuery}
                onChange={e => handleSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border text-sm focus:outline-none transition-colors"
                style={{
                  backgroundColor: 'rgba(10, 20, 40, 0.8)',
                  borderColor: 'rgba(0, 217, 255, 0.25)',
                  color: '#e0e0e0',
                }}
                onFocus={e => (e.target.style.borderColor = '#00d9ff')}
                onBlur={e => (e.target.style.borderColor = 'rgba(0, 217, 255, 0.25)')}
              />
              {searchLoading && (
                <div
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-t-transparent animate-spin"
                  style={{ borderColor: '#00d9ff', borderTopColor: 'transparent' }}
                />
              )}
            </div>
            {searchResults.length > 0 && (
              <div
                className="absolute top-full left-0 right-0 mt-1 rounded-xl border overflow-hidden shadow-lg z-50"
                style={{
                  backgroundColor: '#0a1428',
                  borderColor: 'rgba(0, 217, 255, 0.3)',
                }}
              >
                {searchResults.map(r => (
                  <button
                    key={r.place_id}
                    onClick={() => selectCity(r)}
                    className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors"
                    style={{ color: '#e0e0e0' }}
                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(0, 217, 255, 0.1)')}
                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <MapPin size={13} style={{ color: '#00d9ff', flexShrink: 0 }} />
                    {r.display_name.split(',').slice(0, 3).join(',')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="px-3 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{
                  color: isActive(to) ? '#00d9ff' : '#a0a0a0',
                  backgroundColor: isActive(to) ? 'rgba(0, 217, 255, 0.1)' : 'transparent',
                  textDecoration: 'none',
                }}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            {/* GPS button (desktop) */}
            <button
              onClick={handleMyLocation}
              disabled={geoLoading}
              title="Usar mi ubicación"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium border transition-all"
              style={{
                borderColor: 'rgba(0, 217, 255, 0.4)',
                color: '#00d9ff',
                backgroundColor: 'rgba(0, 217, 255, 0.05)',
              }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(0, 217, 255, 0.15)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(0, 217, 255, 0.05)')}
            >
              <MapPin size={14} />
              <span className="hidden lg:inline">{geoLoading ? 'Buscando...' : 'Mi ubicación'}</span>
            </button>

            {isAuthenticated ? (
              <div className="hidden sm:flex items-center gap-1">
                <span className="text-xs px-2" style={{ color: '#a0a0a0' }}>
                  {user?.name}
                </span>
                <Link
                  to="/profile"
                  title="Perfil"
                  className="p-2 rounded-lg transition-colors"
                  style={{ color: '#a0a0a0' }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.color = '#00d9ff';
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(0,217,255,0.1)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.color = '#a0a0a0';
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                  }}
                >
                  <User size={18} />
                </Link>
                <Link
                  to="/favorites"
                  title="Favoritos"
                  className="p-2 rounded-lg transition-colors"
                  style={{ color: '#ffd700' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,215,0,0.1)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'}
                >
                  <Heart size={18} />
                </Link>
                <button
                  onClick={handleLogout}
                  title="Cerrar sesión"
                  className="p-2 rounded-lg transition-colors"
                  style={{ color: '#a0a0a0' }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.color = '#f72585';
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(247,37,133,0.1)';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.color = '#a0a0a0';
                    (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
                  }}
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                  style={{ color: '#a0a0a0', textDecoration: 'none' }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#e0e0e0')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#a0a0a0')}
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-lg text-sm font-bold transition-all"
                  style={{
                    backgroundColor: '#00d9ff',
                    color: '#0a1428',
                    textDecoration: 'none',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
                  onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                >
                  Registrarse
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(o => !o)}
              className="sm:hidden p-2 rounded-lg"
              style={{ color: '#e0e0e0' }}
              aria-label="Menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className="sm:hidden border-t px-4 pb-4 space-y-2"
          style={{ borderColor: 'rgba(0, 217, 255, 0.15)' }}
        >
          {/* Mobile search */}
          <div className="relative pt-3" ref={searchRef}>
            <input
              type="text"
              placeholder="Buscar ciudad..."
              value={searchQuery}
              onChange={e => handleSearch(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none"
              style={{
                backgroundColor: 'rgba(10, 20, 40, 0.8)',
                borderColor: 'rgba(0, 217, 255, 0.3)',
                color: '#e0e0e0',
              }}
            />
            {searchResults.length > 0 && (
              <div
                className="absolute top-full left-0 right-0 rounded-xl border overflow-hidden mt-1 z-50"
                style={{ backgroundColor: '#0a1428', borderColor: 'rgba(0, 217, 255, 0.3)' }}
              >
                {searchResults.map(r => (
                  <button
                    key={r.place_id}
                    onClick={() => selectCity(r)}
                    className="w-full text-left px-4 py-2.5 text-sm"
                    style={{ color: '#e0e0e0' }}
                  >
                    {r.display_name.split(',').slice(0, 2).join(',')}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Nav links */}
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center px-4 py-3 rounded-xl text-sm font-medium"
              style={{
                color: isActive(to) ? '#00d9ff' : '#e0e0e0',
                backgroundColor: isActive(to) ? 'rgba(0, 217, 255, 0.1)' : 'transparent',
                textDecoration: 'none',
              }}
            >
              {label}
            </Link>
          ))}

          {/* My location */}
          <button
            onClick={handleMyLocation}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm"
            style={{ color: '#00d9ff' }}
          >
            <MapPin size={16} />
            Mi ubicación
          </button>

          {/* Auth */}
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style={{ color: '#e0e0e0', textDecoration: 'none' }}>
                <User size={16} /> Perfil ({user?.name})
              </Link>
              <Link to="/favorites" className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm" style={{ color: '#ffd700', textDecoration: 'none' }}>
                <Heart size={16} /> Favoritos
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm"
                style={{ color: '#f72585' }}
              >
                <LogOut size={16} /> Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="flex items-center px-4 py-3 rounded-xl text-sm" style={{ color: '#e0e0e0', textDecoration: 'none' }}>
                Iniciar sesión
              </Link>
              <Link
                to="/signup"
                className="flex items-center justify-center px-4 py-3 rounded-xl text-sm font-bold"
                style={{ backgroundColor: '#00d9ff', color: '#0a1428', textDecoration: 'none' }}
              >
                Registrarse
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
