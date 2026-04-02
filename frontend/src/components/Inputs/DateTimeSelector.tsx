import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, Clock, AlertTriangle } from 'lucide-react';
import { formatDateTime } from '@/utils/formatters';
import { isDaytime } from '@/utils/validators';

interface DateTimeSelectorProps {
  onDateTimeChange: (date: string, hour: number) => void;
  initialDate?: string;
  initialHour?: number;
}

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function getMaxDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() + 90);
  return d.toISOString().split('T')[0];
}

function getHourGradient(hour: number): string {
  // Returns a CSS gradient background for the slider track
  const pct = (hour / 23) * 100;
  if (hour < 6 || hour > 20) {
    return `linear-gradient(to right, #1a2a4a 0%, #1a2a4a ${pct}%, #2c3e50 ${pct}%, #2c3e50 100%)`;
  }
  return `linear-gradient(to right, #1a3a6a 0%, #2a6fa8 ${pct}%, #1a3a6a ${pct}%, #0a1428 100%)`;
}

const DateTimeSelector: React.FC<DateTimeSelectorProps> = ({
  onDateTimeChange,
  initialDate,
  initialHour = 21,
}) => {
  const [date, setDate] = useState<string>(initialDate || getTodayStr());
  const [hour, setHour] = useState<number>(initialHour);

  useEffect(() => {
    onDateTimeChange(date, hour);
  }, [date, hour, onDateTimeChange]);

  const handleDateChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setDate(e.target.value);
    },
    []
  );

  const handleHourChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setHour(Number(e.target.value));
    },
    []
  );

  const hourStr = hour.toString().padStart(2, '0');
  const isDay = isDaytime(hour);

  const timeOfDay =
    hour >= 5 && hour < 12
      ? '🌅 Amanecer'
      : hour >= 12 && hour < 17
      ? '☀️ Tarde'
      : hour >= 17 && hour < 20
      ? '🌆 Atardecer'
      : '🌙 Noche';

  return (
    <div
      className="rounded-xl p-5 border"
      style={{
        backgroundColor: 'rgba(44, 27, 71, 0.5)',
        borderColor: 'rgba(0, 217, 255, 0.2)',
      }}
    >
      <h3
        className="font-display font-semibold text-base mb-4 flex items-center gap-2"
        style={{ color: '#e0e0e0' }}
      >
        <Calendar size={18} style={{ color: '#00d9ff' }} aria-hidden="true" />
        Fecha y Hora
      </h3>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Date picker */}
        <div className="flex-1">
          <label
            htmlFor="date-picker"
            className="block text-xs font-semibold mb-2 font-mono uppercase tracking-wider"
            style={{ color: '#a0a0a0' }}
          >
            Fecha
          </label>
          <input
            id="date-picker"
            type="date"
            value={date}
            min={getTodayStr()}
            max={getMaxDateStr()}
            onChange={handleDateChange}
            className="w-full px-3 py-2.5 rounded-lg text-sm transition-colors duration-200 focus:outline-none"
            style={{
              backgroundColor: '#0a1428',
              border: '1px solid rgba(0, 217, 255, 0.3)',
              color: '#e0e0e0',
              colorScheme: 'dark',
            }}
            aria-label="Seleccionar fecha"
          />
        </div>

        {/* Hour slider */}
        <div className="flex-1">
          <label
            htmlFor="hour-slider"
            className="block text-xs font-semibold mb-2 font-mono uppercase tracking-wider"
            style={{ color: '#a0a0a0' }}
          >
            Hora UTC — {hourStr}:00 {timeOfDay}
          </label>
          <input
            id="hour-slider"
            type="range"
            min="0"
            max="23"
            step="1"
            value={hour}
            onChange={handleHourChange}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{
              background: getHourGradient(hour),
              accentColor: '#00d9ff',
            }}
            aria-label={`Hora: ${hourStr}:00 UTC`}
            aria-valuemin={0}
            aria-valuemax={23}
            aria-valuenow={hour}
          />
          {/* Hour ticks */}
          <div className="flex justify-between mt-1">
            {[0, 6, 12, 18, 23].map((h) => (
              <span
                key={h}
                className="text-xs font-mono"
                style={{ color: '#a0a0a0' }}
              >
                {h}h
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Preview */}
      <div
        className="mt-4 px-4 py-3 rounded-lg flex items-center gap-3"
        style={{
          backgroundColor: 'rgba(0, 217, 255, 0.07)',
          border: '1px solid rgba(0, 217, 255, 0.15)',
        }}
      >
        <Clock size={16} style={{ color: '#00d9ff' }} aria-hidden="true" />
        <span className="font-mono text-sm" style={{ color: '#00d9ff' }}>
          {formatDateTime(date, hour)}
        </span>
      </div>

      {/* Daytime warning */}
      {isDay && (
        <div
          className="mt-3 px-4 py-3 rounded-lg flex items-start gap-3 slide-up"
          style={{
            backgroundColor: 'rgba(255, 107, 53, 0.1)',
            border: '1px solid rgba(255, 107, 53, 0.3)',
          }}
          role="alert"
        >
          <AlertTriangle
            size={16}
            style={{ color: '#ff6b35', flexShrink: 0, marginTop: 2 }}
            aria-hidden="true"
          />
          <p className="text-sm" style={{ color: '#ff6b35' }}>
            El sol estará alto — pocas estrellas serán visibles. Para mejores
            resultados, selecciona una hora nocturna (19:00 - 05:00).
          </p>
        </div>
      )}
    </div>
  );
};

export default DateTimeSelector;
