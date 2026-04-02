import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Stars, AlertTriangle } from 'lucide-react';
import MapSelector from '@/components/Map/MapSelector';
import DateTimeSelector from '@/components/Inputs/DateTimeSelector';
import Loading from '@/components/Common/Loading';
import ErrorDisplay from '@/components/Common/Error';
import { predictVisibility } from '@/utils/api';
import { isValidCoords, isValidDate, isDaytime } from '@/utils/validators';
import { formatDateTime } from '@/utils/formatters';
import type { PredictionResult } from '@/types/starsight';

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

const Explorer: React.FC = () => {
  const navigate = useNavigate();

  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lon: number;
  } | null>(null);
  const [cityName, setCityName] = useState<string>('');
  const [date, setDate] = useState<string>(getTodayStr());
  const [hour, setHour] = useState<number>(21);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Read pending location from Navbar GPS / city search
  useEffect(() => {
    const raw = sessionStorage.getItem('pendingLocation');
    if (raw) {
      try {
        const { lat, lon, cityName: city } = JSON.parse(raw) as {
          lat: number;
          lon: number;
          cityName: string;
        };
        setSelectedLocation({ lat, lon });
        if (city) setCityName(city);
      } catch {
        // ignore malformed
      }
      sessionStorage.removeItem('pendingLocation');
    }
  }, []);

  const handleLocationSelect = useCallback(
    (lat: number, lon: number, city?: string) => {
      setSelectedLocation({ lat, lon });
      setCityName(city ?? '');
    },
    []
  );

  const handleDateTimeChange = useCallback((newDate: string, newHour: number) => {
    setDate(newDate);
    setHour(newHour);
  }, []);

  const handlePredictAndNavigate = useCallback(async () => {
    if (!selectedLocation) return;
    if (!isValidCoords(selectedLocation.lat, selectedLocation.lon)) return;
    if (!isValidDate(date)) return;

    setLoading(true);
    setError(null);

    try {
      const result: PredictionResult = await predictVisibility({
        latitude: selectedLocation.lat,
        longitude: selectedLocation.lon,
        date,
        hour,
      });
      navigate('/results', { state: { result } });
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Error al conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:8000.');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedLocation, date, hour, navigate]);

  const canPredict =
    selectedLocation !== null &&
    isValidCoords(selectedLocation.lat, selectedLocation.lon) &&
    isValidDate(date);

  const showDaytimeWarning = isDaytime(hour);

  if (loading) {
    return <Loading overlay message="Calculando visibilidad del cielo..." />;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1
          className="font-display font-bold text-2xl sm:text-3xl mb-2"
          style={{ color: '#e0e0e0' }}
        >
          Explorar el Cielo
        </h1>
        <p className="text-sm" style={{ color: '#a0a0a0' }}>
          Selecciona una ubicación en el mapa, configura la fecha y hora, y
          obtén una predicción de visibilidad.
        </p>
      </div>

      <div className="space-y-6">
        {/* Map */}
        <section aria-label="Selector de ubicación">
          <h2
            className="font-display font-semibold text-base mb-3 flex items-center gap-2"
            style={{ color: '#e0e0e0' }}
          >
            <MapPin size={16} style={{ color: '#00d9ff' }} aria-hidden="true" />
            Ubicación
          </h2>
          <MapSelector
            onLocationSelect={handleLocationSelect}
            selectedLocation={selectedLocation}
          />
        </section>

        {/* Selected location info */}
        {selectedLocation && (
          <div
            className="rounded-xl px-5 py-4 border flex flex-wrap gap-3 items-center slide-up"
            style={{
              backgroundColor: 'rgba(0, 217, 255, 0.07)',
              borderColor: 'rgba(0, 217, 255, 0.3)',
            }}
          >
            <MapPin size={16} style={{ color: '#00d9ff' }} aria-hidden="true" />
            <div>
              {cityName && (
                <span
                  className="font-semibold text-sm mr-2"
                  style={{ color: '#e0e0e0' }}
                >
                  {cityName}
                </span>
              )}
              <span className="font-mono text-xs" style={{ color: '#a0a0a0' }}>
                {selectedLocation.lat.toFixed(5)}°,{' '}
                {selectedLocation.lon.toFixed(5)}°
              </span>
            </div>
          </div>
        )}

        {/* Date/time selector */}
        <section aria-label="Selector de fecha y hora">
          <DateTimeSelector
            onDateTimeChange={handleDateTimeChange}
            initialDate={date}
            initialHour={hour}
          />
        </section>

        {/* Daytime warning */}
        {showDaytimeWarning && (
          <div
            className="rounded-xl px-5 py-4 border flex items-start gap-3 fade-enter"
            style={{
              backgroundColor: 'rgba(255, 107, 53, 0.08)',
              borderColor: 'rgba(255, 107, 53, 0.3)',
            }}
            role="alert"
          >
            <AlertTriangle
              size={16}
              style={{ color: '#ff6b35', flexShrink: 0, marginTop: 2 }}
              aria-hidden="true"
            />
            <p className="text-sm" style={{ color: '#ff6b35' }}>
              La hora seleccionada ({hour.toString().padStart(2, '0')}:00 UTC)
              es de día. Las estrellas no serán visibles. Considera usar una
              hora nocturna para mejores resultados.
            </p>
          </div>
        )}

        {/* Error display */}
        {error && (
          <ErrorDisplay
            message={error}
            onRetry={canPredict ? handlePredictAndNavigate : undefined}
          />
        )}

        {/* Summary before predict */}
        {selectedLocation && (
          <div
            className="rounded-xl px-5 py-4 border"
            style={{
              backgroundColor: 'rgba(44, 27, 71, 0.4)',
              borderColor: 'rgba(0, 217, 255, 0.15)',
            }}
          >
            <p className="text-xs font-mono mb-1" style={{ color: '#a0a0a0' }}>
              PREDICCIÓN PARA
            </p>
            <p className="font-semibold text-sm" style={{ color: '#e0e0e0' }}>
              {cityName ||
                `${selectedLocation.lat.toFixed(3)}°, ${selectedLocation.lon.toFixed(3)}°`}
              {' — '}
              {formatDateTime(date, hour)}
            </p>
          </div>
        )}

        {/* Predict button */}
        <button
          onClick={handlePredictAndNavigate}
          disabled={!canPredict || loading}
          className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-xl font-display font-bold text-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            backgroundColor: canPredict ? '#00d9ff' : 'rgba(0, 217, 255, 0.3)',
            color: canPredict ? '#0a1428' : '#a0a0a0',
            boxShadow: canPredict ? '0 0 20px rgba(0, 217, 255, 0.3)' : 'none',
          }}
          aria-label="Predecir visibilidad de constelaciones"
          aria-disabled={!canPredict}
        >
          <Stars size={22} aria-hidden="true" />
          {loading ? 'Calculando...' : 'PREDECIR VISIBILIDAD'}
        </button>

        {!selectedLocation && (
          <p className="text-center text-xs" style={{ color: '#a0a0a0' }}>
            Selecciona una ubicación en el mapa para continuar.
          </p>
        )}
      </div>
    </div>
  );
};

export default Explorer;
