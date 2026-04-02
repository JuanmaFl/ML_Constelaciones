import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Trash2, Info, Stars, ArrowRight } from 'lucide-react';
import { getFavorites, removeFavorite } from '@/utils/storage';
import ConstellationModal from '@/components/Results/ConstellationModal';
import type { FavoriteConstellation } from '@/types/starsight';

const Favorites: React.FC = () => {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<FavoriteConstellation[]>(() => getFavorites());
  const [modal, setModal] = useState<{ name: string; abbreviation: string } | null>(null);

  const handleRemove = useCallback((abbreviation: string) => {
    removeFavorite(abbreviation);
    setFavorites(getFavorites());
  }, []);

  return (
    <div
      className="min-h-screen pt-8 pb-16 px-4 sm:px-6"
      style={{ backgroundColor: '#0a1428' }}
    >
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Heart size={24} style={{ color: '#f72585' }} fill="rgba(247,37,133,0.2)" />
          <div>
            <h1 className="font-poppins font-bold text-2xl" style={{ color: '#e0e0e0' }}>
              Constelaciones Favoritas
            </h1>
            <p className="text-sm" style={{ color: '#a0a0a0' }}>
              {favorites.length === 0
                ? 'Aún no tienes favoritas guardadas'
                : `${favorites.length} constelación${favorites.length !== 1 ? 'es' : ''} guardada${favorites.length !== 1 ? 's' : ''}`}
            </p>
          </div>
        </div>

        {/* Empty state */}
        {favorites.length === 0 ? (
          <div
            className="rounded-2xl border p-12 text-center"
            style={{
              backgroundColor: 'rgba(44, 27, 71, 0.3)',
              borderColor: 'rgba(0, 217, 255, 0.15)',
            }}
          >
            <Stars size={48} className="mx-auto mb-4" style={{ color: '#a0a0a0' }} />
            <p className="font-poppins font-semibold mb-2" style={{ color: '#e0e0e0' }}>
              Sin favoritas todavía
            </p>
            <p className="text-sm mb-6" style={{ color: '#a0a0a0' }}>
              Cuando hagas una predicción, guarda las constelaciones que te interesen con el botón ♡.
            </p>
            <button
              onClick={() => navigate('/explorer')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-poppins font-bold text-sm transition-all"
              style={{ backgroundColor: '#00d9ff', color: '#0a1428' }}
            >
              Explorar el cielo
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {favorites.map((fav) => (
              <FavoriteCard
                key={fav.abbreviation}
                fav={fav}
                onRemove={handleRemove}
                onInfo={() => setModal({ name: fav.name, abbreviation: fav.abbreviation })}
              />
            ))}

            {/* Clear all */}
            <div className="pt-4 text-center">
              <button
                onClick={() => {
                  favorites.forEach(f => removeFavorite(f.abbreviation));
                  setFavorites([]);
                }}
                className="text-sm transition-colors"
                style={{ color: '#a0a0a0' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#f72585')}
                onMouseLeave={e => (e.currentTarget.style.color = '#a0a0a0')}
              >
                Eliminar todas
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <ConstellationModal
          name={modal.name}
          abbreviation={modal.abbreviation}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
};

interface FavCardProps {
  fav: FavoriteConstellation;
  onRemove: (abbr: string) => void;
  onInfo: () => void;
}

const FavoriteCard: React.FC<FavCardProps> = ({ fav, onRemove, onInfo }) => {
  const savedDate = new Date(fav.savedAt).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div
      className="flex items-center gap-4 rounded-2xl border px-5 py-4 transition-all duration-200"
      style={{
        backgroundColor: 'rgba(44, 27, 71, 0.5)',
        borderColor: 'rgba(0, 217, 255, 0.2)',
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(0, 217, 255, 0.4)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(0, 217, 255, 0.2)')}
    >
      {/* Icon */}
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: 'rgba(247, 37, 133, 0.15)' }}
      >
        <Heart size={20} style={{ color: '#f72585' }} fill="#f72585" />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-poppins font-semibold" style={{ color: '#e0e0e0' }}>
            {fav.name}
          </p>
          <span
            className="text-xs font-mono px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: 'rgba(0, 217, 255, 0.1)',
              color: '#00d9ff',
              border: '1px solid rgba(0, 217, 255, 0.3)',
            }}
          >
            {fav.abbreviation}
          </span>
        </div>
        <p className="text-xs mt-0.5" style={{ color: '#606080' }}>
          Guardada el {savedDate}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 flex-shrink-0">
        <button
          onClick={onInfo}
          title="Ver información"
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
          <Info size={17} />
        </button>
        <button
          onClick={() => onRemove(fav.abbreviation)}
          title="Eliminar favorita"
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
          <Trash2 size={17} />
        </button>
      </div>
    </div>
  );
};

export default Favorites;
