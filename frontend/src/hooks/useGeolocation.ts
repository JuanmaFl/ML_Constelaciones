import { useState, useCallback } from 'react';

interface Coords {
  lat: number;
  lon: number;
}

interface GeolocationState {
  coords: Coords | null;
  cityName: string;
  loading: boolean;
  error: string | null;
  requestLocation: () => void;
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    const response = await fetch(url, {
      headers: { 'Accept-Language': 'es' },
    });
    if (!response.ok) return '';
    const data = await response.json() as {
      address?: {
        city?: string;
        town?: string;
        village?: string;
        county?: string;
        country?: string;
      };
    };
    const address = data.address;
    if (!address) return '';
    const place =
      address.city ||
      address.town ||
      address.village ||
      address.county ||
      '';
    const country = address.country || '';
    return place ? `${place}, ${country}` : country;
  } catch {
    return '';
  }
}

export function useGeolocation(): GeolocationState {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [cityName, setCityName] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('La geolocalización no está disponible en tu navegador.');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        setCoords({ lat, lon });

        const city = await reverseGeocode(lat, lon);
        setCityName(city);
        setLoading(false);
      },
      (geoError) => {
        setLoading(false);
        switch (geoError.code) {
          case geoError.PERMISSION_DENIED:
            setError('Permiso de ubicación denegado.');
            break;
          case geoError.POSITION_UNAVAILABLE:
            setError('Ubicación no disponible.');
            break;
          case geoError.TIMEOUT:
            setError('Tiempo de espera agotado al obtener ubicación.');
            break;
          default:
            setError('Error al obtener la ubicación.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

  return { coords, cityName, loading, error, requestLocation };
}

export default useGeolocation;
