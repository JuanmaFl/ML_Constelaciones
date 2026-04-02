import React, { useEffect, useRef, useState } from 'react';
import { Heart, Info } from 'lucide-react';
import type { Constellation } from '@/types/starsight';
import ConstellationModal from '@/components/Results/ConstellationModal';
import {
  formatProbability,
  formatAltitude,
  formatCompass,
  getVisibilityColor,
} from '@/utils/formatters';

interface ConstellationCardProps {
  constellation: Constellation;
  index: number;
  onFavoriteToggle?: (abbr: string) => void;
  isFavorite?: boolean;
}

function getArrowByAltitude(alt: number): string {
  if (alt > 60) return '⬆';
  if (alt > 30) return '↗';
  if (alt > 10) return '→';
  return '↘';
}

function getStatusLabel(prob: number): string {
  if (prob >= 0.7) return '✓ VISIBLE AHORA';
  if (prob >= 0.4) return '◑ PARCIALMENTE VISIBLE';
  return '✗ BAJA VISIBILIDAD';
}

const ConstellationCard: React.FC<ConstellationCardProps> = ({
  constellation,
  index,
  onFavoriteToggle,
  isFavorite = false,
}) => {
  const [barWidth, setBarWidth] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      const timer = setTimeout(() => {
        setBarWidth(constellation.visibility_probability * 100);
      }, 100 + index * 60);
      return () => clearTimeout(timer);
    }
  }, [constellation.visibility_probability, index]);

  const prob = constellation.visibility_probability;
  const visColor = getVisibilityColor(prob);
  const statusLabel = getStatusLabel(prob);
  const arrow = getArrowByAltitude(constellation.altitude_deg);

  return (
    <div
      className="rounded-xl border transition-all duration-300 overflow-hidden flex flex-col card-stagger slide-up"
      style={{
        backgroundColor: 'var(--color-dark-secondary)',
        borderColor: 'rgba(0, 217, 255, 0.3)',
        animationDelay: `${index * 60}ms`,
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = 'scale(1.04)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 20px rgba(0, 217, 255, 0.25)`;
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLDivElement).style.transform = 'scale(1)';
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b"
        style={{ borderColor: 'rgba(0, 217, 255, 0.15)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-base" aria-hidden="true">🌟</span>
          <span
            className="font-display font-semibold text-sm truncate"
            style={{ color: '#e0e0e0' }}
          >
            {constellation.name}
          </span>
        </div>
        <span
          className="font-mono text-xs font-bold px-2 py-0.5 rounded shrink-0 ml-2"
          style={{
            backgroundColor: 'rgba(0, 217, 255, 0.1)',
            color: '#00d9ff',
            border: '1px solid rgba(0, 217, 255, 0.3)',
          }}
        >
          {constellation.abbreviation}
        </span>
      </div>

      {/* Body */}
      <div className="px-4 py-3 flex-1 space-y-3">
        {/* Probability bar */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs" style={{ color: '#a0a0a0' }}>
              Visibilidad
            </span>
            <span
              className="text-sm font-bold font-mono"
              style={{ color: visColor }}
            >
              {formatProbability(prob)}
            </span>
          </div>
          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
            role="progressbar"
            aria-label={`Probabilidad de visibilidad: ${formatProbability(prob)}`}
            aria-valuenow={Math.round(prob * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${barWidth}%`,
                backgroundColor: visColor,
                boxShadow: prob > 0.6 ? `0 0 6px ${visColor}80` : 'none',
              }}
            />
          </div>
        </div>

        {/* Position info */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span style={{ color: '#a0a0a0' }}>Altitud</span>
            <span className="font-mono" style={{ color: '#e0e0e0' }}>
              {formatAltitude(constellation.altitude_deg)} {arrow}
            </span>
          </div>
          <div className="flex justify-between text-xs">
            <span style={{ color: '#a0a0a0' }}>Acimut</span>
            <span className="font-mono" style={{ color: '#e0e0e0' }}>
              {formatCompass(constellation.compass_direction, constellation.azimuth_deg)}
            </span>
          </div>
        </div>

        {/* Status */}
        <div
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold font-mono"
          style={{
            backgroundColor: `${visColor}15`,
            color: visColor,
            border: `1px solid ${visColor}30`,
          }}
        >
          {statusLabel}
        </div>

        {/* Modal */}
        {showModal && (
          <ConstellationModal
            name={constellation.name}
            abbreviation={constellation.abbreviation}
            onClose={() => setShowModal(false)}
          />
        )}
      </div>

      {/* Footer actions */}
      <div
        className="flex items-center gap-2 px-4 py-3 border-t"
        style={{ borderColor: 'rgba(0, 217, 255, 0.1)' }}
      >
        <button
          onClick={() => onFavoriteToggle?.(constellation.abbreviation)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105"
          style={{
            backgroundColor: isFavorite
              ? 'rgba(247, 37, 133, 0.15)'
              : 'rgba(255,255,255,0.05)',
            color: isFavorite ? '#f72585' : '#a0a0a0',
            border: `1px solid ${isFavorite ? 'rgba(247, 37, 133, 0.3)' : 'rgba(255,255,255,0.1)'}`,
          }}
          aria-label={
            isFavorite
              ? `Quitar ${constellation.name} de favoritos`
              : `Añadir ${constellation.name} a favoritos`
          }
        >
          <Heart
            size={12}
            fill={isFavorite ? '#f72585' : 'none'}
            aria-hidden="true"
          />
          {isFavorite ? 'Guardado' : 'Guardar'}
        </button>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 hover:scale-105"
          style={{
            backgroundColor: 'rgba(255,255,255,0.05)',
            color: '#a0a0a0',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
          aria-label={`Ver información de ${constellation.name}`}
        >
          <Info size={12} aria-hidden="true" />
          Info
        </button>
      </div>
    </div>
  );
};

export default ConstellationCard;
