import React, { useState, useCallback } from 'react';
import { MapPin, Calendar } from 'lucide-react';
import type { PredictionResult, FavoriteConstellation } from '@/types/starsight';
import WeatherWidget from './WeatherWidget';
import SkyVisualization from './SkyVisualization';
import ConstellationCard from './ConstellationCard';
import { formatDateTime } from '@/utils/formatters';
import {
  saveFavorite,
  removeFavorite,
  isFavorite as checkIsFavorite,
  getFavorites,
} from '@/utils/storage';

interface PredictionResultsProps {
  result: PredictionResult;
}

const PredictionResults: React.FC<PredictionResultsProps> = ({ result }) => {
  const [favorites, setFavorites] = useState<FavoriteConstellation[]>(() =>
    getFavorites()
  );

  // Parse date and hour from datetime_utc (e.g., "2026-04-01T22:00:00Z")
  const dtParts = result.datetime_utc.split('T');
  const date = dtParts[0] ?? '';
  const hourStr = dtParts[1]?.split(':')[0] ?? '0';
  const hour = parseInt(hourStr, 10);

  const sortedConstellations = [...result.constellations].sort(
    (a, b) => b.visibility_probability - a.visibility_probability
  );

  const handleFavoriteToggle = useCallback((abbr: string) => {
    const constellation = result.constellations.find(
      (c) => c.abbreviation === abbr
    );
    if (!constellation) return;

    if (checkIsFavorite(abbr)) {
      removeFavorite(abbr);
    } else {
      saveFavorite({
        abbreviation: abbr,
        name: constellation.name,
        savedAt: new Date().toISOString(),
      });
    }
    setFavorites(getFavorites());
  }, [result.constellations]);

  const isFav = useCallback(
    (abbr: string) => favorites.some((f) => f.abbreviation === abbr),
    [favorites]
  );

  return (
    <div className="space-y-6">
      {/* Header info */}
      <div
        className="rounded-xl px-5 py-4 border flex flex-wrap gap-4 items-center justify-between"
        style={{
          backgroundColor: 'rgba(44, 27, 71, 0.5)',
          borderColor: 'rgba(0, 217, 255, 0.2)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <MapPin size={16} style={{ color: '#00d9ff' }} aria-hidden="true" />
          <span className="font-mono text-sm" style={{ color: '#e0e0e0' }}>
            {result.location.latitude.toFixed(4)}°,{' '}
            {result.location.longitude.toFixed(4)}°
            {result.location.elevation > 0 && (
              <span style={{ color: '#a0a0a0' }}>
                {' '}
                — {Math.round(result.location.elevation)}m alt.
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <Calendar size={16} style={{ color: '#00d9ff' }} aria-hidden="true" />
          <span className="font-mono text-sm" style={{ color: '#e0e0e0' }}>
            {formatDateTime(date, hour)}
          </span>
        </div>
      </div>

      {/* Main layout: weather + sky + cards */}
      {/* Desktop: 3 cols, Tablet: 2 cols, Mobile: 1 col */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Weather widget */}
        <div className="lg:col-span-1">
          <WeatherWidget weather={result.weather} skyScore={result.sky_quality_score} />
        </div>

        {/* Sky visualization */}
        <div
          className="lg:col-span-1 rounded-xl border p-5"
          style={{
            backgroundColor: 'rgba(6, 13, 31, 0.8)',
            borderColor: 'rgba(0, 217, 255, 0.2)',
          }}
        >
          <SkyVisualization
            constellations={result.constellations}
            sunAltitude={result.weather.sun_altitude}
            moonPhase={result.weather.moon_phase}
          />
        </div>

        {/* Summary stats — shows as 3rd column on desktop */}
        <div
          className="lg:col-span-1 rounded-xl border p-5"
          style={{
            backgroundColor: 'rgba(44, 27, 71, 0.4)',
            borderColor: 'rgba(0, 217, 255, 0.2)',
          }}
        >
          <h3
            className="font-display font-semibold text-base mb-4"
            style={{ color: '#e0e0e0' }}
          >
            Resumen de Visibilidad
          </h3>
          <div className="space-y-3">
            {[
              {
                label: 'Excelentes (>75%)',
                count: sortedConstellations.filter(
                  (c) => c.visibility_probability >= 0.75
                ).length,
                color: '#00ff41',
              },
              {
                label: 'Buenas (50–75%)',
                count: sortedConstellations.filter(
                  (c) =>
                    c.visibility_probability >= 0.5 &&
                    c.visibility_probability < 0.75
                ).length,
                color: '#00d9ff',
              },
              {
                label: 'Regulares (25–50%)',
                count: sortedConstellations.filter(
                  (c) =>
                    c.visibility_probability >= 0.25 &&
                    c.visibility_probability < 0.5
                ).length,
                color: '#ff6b35',
              },
              {
                label: 'Bajas (<25%)',
                count: sortedConstellations.filter(
                  (c) => c.visibility_probability < 0.25
                ).length,
                color: '#f72585',
              },
            ].map(({ label, count, color }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span className="text-sm" style={{ color: '#a0a0a0' }}>
                    {label}
                  </span>
                </div>
                <span className="font-mono font-bold text-sm" style={{ color }}>
                  {count}
                </span>
              </div>
            ))}
          </div>

          <div
            className="mt-4 pt-4 border-t"
            style={{ borderColor: 'rgba(255,255,255,0.08)' }}
          >
            <div className="text-center">
              <div
                className="text-3xl font-bold font-mono"
                style={{ color: '#00d9ff' }}
              >
                {sortedConstellations.length}
              </div>
              <div className="text-xs mt-0.5" style={{ color: '#a0a0a0' }}>
                constelaciones analizadas
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Constellation cards grid */}
      <div>
        <h2
          className="font-display font-bold text-lg mb-4"
          style={{ color: '#e0e0e0' }}
        >
          Constelaciones ({sortedConstellations.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {sortedConstellations.map((c, i) => (
            <ConstellationCard
              key={c.abbreviation}
              constellation={c}
              index={i}
              isFavorite={isFav(c.abbreviation)}
              onFavoriteToggle={handleFavoriteToggle}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default PredictionResults;
