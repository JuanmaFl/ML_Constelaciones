import React, { useEffect } from 'react';
import { X, Star } from 'lucide-react';

interface ConstellationInfo {
  mythology: string;
  visibility_months: string[];
  brightest_stars: string[];
  area_deg2: number;
  image_url?: string;
  hemisphere: string;
}

const CONSTELLATION_INFO: Record<string, ConstellationInfo> = {
  Orion: {
    mythology:
      'El gran cazador de la mitología griega. Según la leyenda, Orión era hijo de Poseidón y boastaba ser el mejor cazador del mundo. Artemisa lo amaba pero Apolo, celoso, la engañó para que lo matara con una flecha. Convertido en constelación, persigue eternamente a los siete Pléyades por el cielo.',
    visibility_months: ['Oct', 'Nov', 'Dic', 'Ene', 'Feb', 'Mar'],
    brightest_stars: ['Rigel (β)', 'Betelgeuse (α)', 'Bellatrix (γ)', 'Saiph (κ)', 'Mintaka (δ)'],
    area_deg2: 594,
    hemisphere: 'Ambos hemisferios',
    image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Orion_IAU.svg/300px-Orion_IAU.svg.png',
  },
  'Ursa Major': {
    mythology:
      'La Osa Mayor, asociada con Calisto, una ninfa convertida en osa por Zeus. Su hijo Arcas casi la mató sin reconocerla, y Zeus los transformó a ambos en constelaciones. Contiene el famoso asterismo del Carro (Big Dipper), que señala siempre hacia la Estrella Polar.',
    visibility_months: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago'],
    brightest_stars: ['Alioth (ε)', 'Dubhe (α)', 'Alkaid (η)', 'Mizar (ζ)', 'Merak (β)'],
    area_deg2: 1280,
    hemisphere: 'Hemisferio Norte',
    image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Ursa_Major_IAU.svg/300px-Ursa_Major_IAU.svg.png',
  },
  Scorpius: {
    mythology:
      'El Escorpión enviado por Gaia para matar a Orión, el cazador arrogante. Zeus los colocó en lados opuestos del cielo — cuando Orión se pone por el oeste, Escorpio sale por el este, para que no se vean nunca. Es una de las constelaciones más reconocibles del verano.',
    visibility_months: ['May', 'Jun', 'Jul', 'Ago', 'Sep'],
    brightest_stars: ['Antares (α)', 'Shaula (λ)', 'Sargas (θ)', 'Dschubba (δ)'],
    area_deg2: 497,
    hemisphere: 'Hemisferio Sur preferente',
    image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Scorpius_IAU.svg/300px-Scorpius_IAU.svg.png',
  },
  Cassiopeia: {
    mythology:
      'La reina vanidosa de Etiopía que se jactaba de ser más bella que las Nereidas. Poseidón la castigó obligándola a girar eternamente alrededor del Polo Norte. Su forma en W o M es inconfundible y sirve de guía para encontrar la Vía Láctea.',
    visibility_months: ['Sep', 'Oct', 'Nov', 'Dic', 'Ene', 'Feb'],
    brightest_stars: ['Schedar (α)', 'Caph (β)', 'Gamma Cas (γ)', 'Ruchbah (δ)'],
    area_deg2: 598,
    hemisphere: 'Hemisferio Norte',
    image_url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Cassiopeia_IAU.svg/300px-Cassiopeia_IAU.svg.png',
  },
  'Leo': {
    mythology:
      'El León de Nemea, primer trabajo de Hércules. Era una bestia invulnerable a las armas mortales; Hércules lo estranguló con sus propias manos. Zeus lo inmoralizó en el cielo como testimonio del valor de su hijo. La brillante Regulus marca el corazón del León.',
    visibility_months: ['Feb', 'Mar', 'Abr', 'May', 'Jun'],
    brightest_stars: ['Regulus (α)', 'Denebola (β)', 'Algieba (γ)', 'Zosma (δ)'],
    area_deg2: 947,
    hemisphere: 'Ambos hemisferios',
  },
};

interface Props {
  name: string;
  abbreviation: string;
  onClose: () => void;
}

const ConstellationModal: React.FC<Props> = ({ name, abbreviation, onClose }) => {
  const info = CONSTELLATION_INFO[name] ?? {
    mythology: `${name} es una de las 88 constelaciones oficiales reconocidas por la Unión Astronómica Internacional. Cada constelación tiene su propia historia en la mitología de diversas culturas.`,
    visibility_months: [],
    brightest_stars: [],
    area_deg2: 0,
    hemisphere: 'Variable',
  };

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[2000] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.75)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-lg rounded-2xl border overflow-hidden shadow-2xl"
        style={{
          backgroundColor: '#0a1428',
          borderColor: 'rgba(0, 217, 255, 0.4)',
          maxHeight: '85vh',
        }}
      >
        {/* Header */}
        <div
          className="sticky top-0 flex items-center justify-between px-6 py-4 border-b"
          style={{
            backgroundColor: '#0a1428',
            borderColor: 'rgba(0, 217, 255, 0.2)',
          }}
        >
          <div className="flex items-center gap-3">
            <Star size={20} style={{ color: '#ffd700' }} fill="rgba(255,215,0,0.3)" />
            <div>
              <h2 className="font-poppins font-bold text-lg" style={{ color: '#e0e0e0' }}>
                {name}
              </h2>
              <p className="text-xs font-mono" style={{ color: '#a0a0a0' }}>
                {abbreviation} · {info.hemisphere}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-colors"
            style={{ color: '#a0a0a0' }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.color = '#e0e0e0';
              (e.currentTarget as HTMLElement).style.backgroundColor = 'rgba(255,255,255,0.08)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.color = '#a0a0a0';
              (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
            }}
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto p-6 space-y-5" style={{ maxHeight: 'calc(85vh - 72px)' }}>
          {/* Image */}
          {info.image_url && (
            <div
              className="rounded-xl overflow-hidden flex justify-center p-4"
              style={{ backgroundColor: 'rgba(44, 27, 71, 0.4)' }}
            >
              <img
                src={info.image_url}
                alt={`Constelación ${name}`}
                className="max-h-52 object-contain"
                onError={e => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Mythology */}
          <section>
            <h3 className="font-poppins font-semibold text-sm uppercase tracking-wider mb-2" style={{ color: '#00d9ff' }}>
              Mitología
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: '#c0c0c0' }}>
              {info.mythology}
            </p>
          </section>

          {/* Brightest stars */}
          {info.brightest_stars.length > 0 && (
            <section>
              <h3 className="font-poppins font-semibold text-sm uppercase tracking-wider mb-2" style={{ color: '#00d9ff' }}>
                Estrellas Principales
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {info.brightest_stars.map(star => (
                  <div
                    key={star}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
                    style={{ backgroundColor: 'rgba(44, 27, 71, 0.5)' }}
                  >
                    <span style={{ color: '#ffd700' }}>★</span>
                    <span style={{ color: '#e0e0e0' }}>{star}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Stats */}
          <section className="grid grid-cols-2 gap-3">
            {info.area_deg2 > 0 && (
              <div className="rounded-xl p-3" style={{ backgroundColor: 'rgba(44, 27, 71, 0.4)' }}>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#a0a0a0' }}>
                  Área
                </p>
                <p className="font-mono font-semibold" style={{ color: '#e0e0e0' }}>
                  {info.area_deg2} deg²
                </p>
              </div>
            )}
            {info.visibility_months.length > 0 && (
              <div className="rounded-xl p-3" style={{ backgroundColor: 'rgba(44, 27, 71, 0.4)' }}>
                <p className="text-xs uppercase tracking-wider mb-1" style={{ color: '#a0a0a0' }}>
                  Mejor visible
                </p>
                <p className="font-mono text-sm" style={{ color: '#e0e0e0' }}>
                  {info.visibility_months.slice(0, 3).join(' · ')}
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default ConstellationModal;
