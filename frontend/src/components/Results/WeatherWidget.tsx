import React from 'react';
import {
  Cloud,
  Droplets,
  Thermometer,
  Wind,
  Sun,
  Moon,
  Star,
} from 'lucide-react';
import type { WeatherData } from '@/types/starsight';
import { getMoonPhaseLabel } from '@/utils/formatters';

interface WeatherWidgetProps {
  weather: WeatherData;
  skyScore: number;
}

interface StatRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  subValue?: string;
}

const StatRow: React.FC<StatRowProps> = ({ icon, label, value, subValue }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
    <div className="flex items-center gap-2.5">
      <span style={{ color: '#a0a0a0' }}>{icon}</span>
      <span className="text-sm" style={{ color: '#a0a0a0' }}>
        {label}
      </span>
    </div>
    <div className="text-right">
      <span className="text-sm font-semibold font-mono" style={{ color: '#e0e0e0' }}>
        {value}
      </span>
      {subValue && (
        <div className="text-xs font-mono" style={{ color: '#a0a0a0' }}>
          {subValue}
        </div>
      )}
    </div>
  </div>
);

interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  label?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  color = '#00d9ff',
  label,
}) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div>
      {label && (
        <div className="flex justify-between text-xs mb-1" style={{ color: '#a0a0a0' }}>
          <span>{label}</span>
          <span className="font-mono" style={{ color: '#e0e0e0' }}>
            {Math.round(value)}%
          </span>
        </div>
      )}
      <div
        className="w-full h-2 rounded-full overflow-hidden"
        style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
};

function getSkyScoreColor(score: number): string {
  if (score >= 70) return '#00ff41';
  if (score >= 50) return '#ff6b35';
  return '#f72585';
}

function getSkyScoreLabel(score: number): string {
  if (score >= 80) return 'Excelente';
  if (score >= 65) return 'Muy Buena';
  if (score >= 50) return 'Buena';
  if (score >= 35) return 'Regular';
  return 'Mala';
}

const WeatherWidget: React.FC<WeatherWidgetProps> = ({ weather, skyScore }) => {
  const scoreColor = getSkyScoreColor(skyScore);
  const scoreLabel = getSkyScoreLabel(skyScore);
  const moonLabel = getMoonPhaseLabel(weather.moon_phase);
  const moonPct = Math.round(weather.moon_phase * 100);

  const cloudColor =
    weather.cloud_cover < 30
      ? '#00ff41'
      : weather.cloud_cover < 60
      ? '#ff6b35'
      : '#f72585';

  return (
    <div
      className="rounded-xl border p-5 h-full"
      style={{
        backgroundColor: 'rgba(44, 27, 71, 0.6)',
        borderColor: 'rgba(0, 217, 255, 0.2)',
      }}
    >
      <h3
        className="font-display font-semibold text-base mb-4 flex items-center gap-2"
        style={{ color: '#e0e0e0' }}
      >
        <Wind size={16} style={{ color: '#00d9ff' }} aria-hidden="true" />
        Condiciones Atmosféricas
      </h3>

      {/* Sky Quality Score */}
      <div
        className="mb-5 p-4 rounded-xl"
        style={{
          backgroundColor: 'rgba(0, 217, 255, 0.05)',
          border: `1px solid ${scoreColor}40`,
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star size={16} style={{ color: scoreColor }} aria-hidden="true" />
            <span className="text-sm font-semibold" style={{ color: '#e0e0e0' }}>
              Calidad del Cielo
            </span>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold font-mono" style={{ color: scoreColor }}>
              {Math.round(skyScore)}
            </span>
            <span className="text-xs ml-1" style={{ color: '#a0a0a0' }}>
              /100
            </span>
          </div>
        </div>
        <div
          className="w-full h-3 rounded-full overflow-hidden"
          style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
          role="progressbar"
          aria-label={`Calidad del cielo: ${Math.round(skyScore)} de 100`}
          aria-valuenow={Math.round(skyScore)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${Math.min(100, Math.max(0, skyScore))}%`,
              backgroundColor: scoreColor,
              boxShadow: `0 0 8px ${scoreColor}80`,
            }}
          />
        </div>
        <div className="text-right mt-1">
          <span className="text-xs font-mono font-semibold" style={{ color: scoreColor }}>
            {scoreLabel}
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-0">
        <StatRow
          icon={<Sun size={15} aria-hidden="true" />}
          label="Altitud Solar"
          value={`${Math.round(weather.sun_altitude)}°`}
          subValue={weather.sun_altitude > 0 ? 'Sobre el horizonte' : 'Bajo el horizonte'}
        />
        <StatRow
          icon={<Moon size={15} aria-hidden="true" />}
          label="Fase Lunar"
          value={moonLabel}
          subValue={`${moonPct}% iluminación`}
        />

        {/* Cloud cover with bar */}
        <div className="py-2.5 border-b border-white/5">
          <div className="flex items-center gap-2.5 mb-2">
            <Cloud size={15} style={{ color: '#a0a0a0' }} aria-hidden="true" />
            <span className="text-sm" style={{ color: '#a0a0a0' }}>
              Nubosidad
            </span>
          </div>
          <ProgressBar
            value={weather.cloud_cover}
            color={cloudColor}
            label=""
          />
          <div className="text-right mt-0.5">
            <span className="text-xs font-mono font-semibold" style={{ color: cloudColor }}>
              {Math.round(weather.cloud_cover)}%
            </span>
          </div>
        </div>

        <StatRow
          icon={<Droplets size={15} aria-hidden="true" />}
          label="Humedad"
          value={`${Math.round(weather.humidity)}%`}
        />
        <StatRow
          icon={<Thermometer size={15} aria-hidden="true" />}
          label="Temperatura"
          value={`${Math.round(weather.temperature)}°C`}
        />
        {weather.precipitation > 0 && (
          <StatRow
            icon={<Droplets size={15} aria-hidden="true" />}
            label="Precipitación"
            value={`${weather.precipitation.toFixed(1)} mm`}
          />
        )}
      </div>
    </div>
  );
};

export default WeatherWidget;
