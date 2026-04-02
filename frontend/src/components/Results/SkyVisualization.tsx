import React, { useMemo } from 'react';
import type { Constellation } from '@/types/starsight';

interface SkyVisualizationProps {
  constellations: Constellation[];
  sunAltitude: number;
  moonPhase: number;
}

// Convert altitude (0-90) and azimuth (0-360) to SVG x,y
// Center is zenith (altitude=90), edge is horizon (altitude=0)
function altAzToXY(
  alt: number,
  az: number,
  cx: number,
  cy: number,
  radius: number
): { x: number; y: number } {
  // Distance from center: 0 at zenith, radius at horizon
  const r = radius * (1 - Math.max(0, alt) / 90);
  const x = cx + r * Math.sin(az * Math.PI / 180);
  const y = cy - r * Math.cos(az * Math.PI / 180);
  return { x, y };
}

const SkyVisualization: React.FC<SkyVisualizationProps> = ({
  constellations,
  sunAltitude,
  moonPhase,
}) => {
  const size = 380;
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size / 2) - 30;

  // Top 15 visible constellations sorted by probability
  const visibleConstellations = useMemo(() => {
    return [...constellations]
      .filter((c) => c.altitude_deg > -5) // include slightly below horizon
      .sort((a, b) => b.visibility_probability - a.visibility_probability)
      .slice(0, 15);
  }, [constellations]);

  // Sun position (if relevant)
  const sunVisible = sunAltitude > -18;
  const sunAz = 180; // approximate south for visualization
  const sunPos = altAzToXY(sunAltitude, sunAz, cx, cy, radius);

  // Moon position
  const moonAz = 90; // approximate east
  const moonAlt = 30; // approximate
  const moonPos = altAzToXY(moonAlt, moonAz, cx, cy, radius);

  function getDotColor(prob: number): string {
    if (prob >= 0.75) return '#00ff41';
    if (prob >= 0.5) return '#00d9ff';
    if (prob >= 0.25) return '#ff6b35';
    return '#666';
  }

  function getDotSize(prob: number): number {
    return 3 + prob * 5;
  }

  return (
    <div className="flex flex-col items-center">
      <h3
        className="font-display font-semibold text-base mb-3 text-center"
        style={{ color: '#e0e0e0' }}
      >
        Proyección del Cielo
      </h3>
      <div className="w-full max-w-sm mx-auto">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full"
          style={{ maxWidth: 400 }}
          role="img"
          aria-label="Proyección circular del cielo mostrando posiciones de constelaciones"
        >
          {/* Dark background */}
          <circle cx={cx} cy={cy} r={radius + 20} fill="#060d1f" />

          {/* Outer horizon ring */}
          <circle
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke="rgba(0, 217, 255, 0.3)"
            strokeWidth="1.5"
          />

          {/* Altitude rings at 30° and 60° */}
          <circle
            cx={cx}
            cy={cy}
            r={radius * (1 - 30 / 90)}
            fill="none"
            stroke="rgba(0, 217, 255, 0.12)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <circle
            cx={cx}
            cy={cy}
            r={radius * (1 - 60 / 90)}
            fill="none"
            stroke="rgba(0, 217, 255, 0.12)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Crosshairs */}
          <line
            x1={cx}
            y1={cy - radius}
            x2={cx}
            y2={cy + radius}
            stroke="rgba(0, 217, 255, 0.08)"
            strokeWidth="1"
          />
          <line
            x1={cx - radius}
            y1={cy}
            x2={cx + radius}
            y2={cy}
            stroke="rgba(0, 217, 255, 0.08)"
            strokeWidth="1"
          />

          {/* Altitude labels */}
          <text
            x={cx + 4}
            y={cy - radius * (1 - 30 / 90) - 3}
            fontSize="9"
            fill="rgba(0, 217, 255, 0.4)"
            fontFamily="IBM Plex Mono, monospace"
          >
            30°
          </text>
          <text
            x={cx + 4}
            y={cy - radius * (1 - 60 / 90) - 3}
            fontSize="9"
            fill="rgba(0, 217, 255, 0.4)"
            fontFamily="IBM Plex Mono, monospace"
          >
            60°
          </text>

          {/* Cardinal direction labels */}
          <text
            x={cx}
            y={cy - radius - 10}
            textAnchor="middle"
            fontSize="12"
            fontWeight="bold"
            fill="rgba(255, 215, 0, 0.8)"
            fontFamily="IBM Plex Mono, monospace"
          >
            N
          </text>
          <text
            x={cx}
            y={cy + radius + 18}
            textAnchor="middle"
            fontSize="12"
            fontWeight="bold"
            fill="rgba(255, 215, 0, 0.8)"
            fontFamily="IBM Plex Mono, monospace"
          >
            S
          </text>
          <text
            x={cx + radius + 12}
            y={cy + 4}
            textAnchor="middle"
            fontSize="12"
            fontWeight="bold"
            fill="rgba(255, 215, 0, 0.8)"
            fontFamily="IBM Plex Mono, monospace"
          >
            E
          </text>
          <text
            x={cx - radius - 12}
            y={cy + 4}
            textAnchor="middle"
            fontSize="12"
            fontWeight="bold"
            fill="rgba(255, 215, 0, 0.8)"
            fontFamily="IBM Plex Mono, monospace"
          >
            O
          </text>

          {/* Background stars (decorative) */}
          {Array.from({ length: 40 }).map((_, i) => {
            const angle = (i * 137.5 * Math.PI) / 180;
            const dist = (radius - 10) * Math.sqrt((i + 1) / 40);
            const sx = cx + dist * Math.cos(angle);
            const sy = cy + dist * Math.sin(angle);
            const inCircle = Math.sqrt((sx - cx) ** 2 + (sy - cy) ** 2) < radius - 5;
            if (!inCircle) return null;
            return (
              <circle
                key={`bg-star-${i}`}
                cx={sx}
                cy={sy}
                r={0.5 + (i % 3) * 0.3}
                fill="rgba(255,255,255,0.25)"
              />
            );
          })}

          {/* Sun indicator */}
          {sunVisible && (
            <g>
              <circle
                cx={sunPos.x}
                cy={sunPos.y}
                r={8}
                fill="rgba(255, 215, 0, 0.3)"
                stroke="#ffd700"
                strokeWidth="1.5"
              />
              <text
                x={sunPos.x}
                y={sunPos.y + 3}
                textAnchor="middle"
                fontSize="9"
                fill="#ffd700"
              >
                ☀
              </text>
              <text
                x={sunPos.x}
                y={sunPos.y + 16}
                textAnchor="middle"
                fontSize="7"
                fill="rgba(255, 215, 0, 0.6)"
                fontFamily="IBM Plex Mono, monospace"
              >
                SOL
              </text>
            </g>
          )}

          {/* Moon indicator */}
          <g>
            <circle
              cx={moonPos.x}
              cy={moonPos.y}
              r={6}
              fill={`rgba(255, 255, 255, ${0.1 + moonPhase * 0.4})`}
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="1"
            />
            <text
              x={moonPos.x}
              y={moonPos.y + 3}
              textAnchor="middle"
              fontSize="8"
              fill="rgba(255,255,255,0.7)"
            >
              {moonPhase < 0.5 ? '🌒' : '🌔'}
            </text>
          </g>

          {/* Constellation dots */}
          {visibleConstellations.map((c) => {
            const pos = altAzToXY(c.altitude_deg, c.azimuth_deg, cx, cy, radius);
            const color = getDotColor(c.visibility_probability);
            const dotR = getDotSize(c.visibility_probability);
            const isHighProb = c.visibility_probability >= 0.5;

            return (
              <g key={c.abbreviation}>
                {/* Glow ring for high-probability constellations */}
                {isHighProb && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={dotR + 4}
                    fill="none"
                    stroke={color}
                    strokeWidth="0.5"
                    opacity="0.3"
                  />
                )}
                {/* Main dot */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={dotR}
                  fill={color}
                  opacity={0.6 + c.visibility_probability * 0.4}
                >
                  <title>{c.name} — {Math.round(c.visibility_probability * 100)}%</title>
                </circle>
                {/* Label */}
                <text
                  x={pos.x}
                  y={pos.y - dotR - 3}
                  textAnchor="middle"
                  fontSize="8"
                  fill={color}
                  fontFamily="IBM Plex Mono, monospace"
                  opacity={0.7 + c.visibility_probability * 0.3}
                >
                  {c.abbreviation}
                </text>
              </g>
            );
          })}

          {/* Zenith marker */}
          <circle cx={cx} cy={cy} r={3} fill="rgba(0, 217, 255, 0.5)" />
          <circle cx={cx} cy={cy} r={1} fill="#00d9ff" />
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-3">
        {[
          { color: '#00ff41', label: 'Excelente (>75%)' },
          { color: '#00d9ff', label: 'Buena (50-75%)' },
          { color: '#ff6b35', label: 'Regular (25-50%)' },
          { color: '#666', label: 'Baja (<25%)' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: color }}
              aria-hidden="true"
            />
            <span className="text-xs font-mono" style={{ color: '#a0a0a0' }}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkyVisualization;
