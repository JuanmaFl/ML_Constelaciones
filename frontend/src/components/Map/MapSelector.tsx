import React, { useEffect, useRef, useState, useCallback } from 'react';
import { MapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, MapPin } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';

// Fix default marker icon for Vite
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

interface MapSelectorProps {
  onLocationSelect: (lat: number, lon: number, cityName?: string) => void;
  selectedLocation?: { lat: number; lon: number } | null;
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;
    const res = await fetch(url, { headers: { 'Accept-Language': 'es' } });
    if (!res.ok) return '';
    const data = await res.json() as {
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
    const place = address.city || address.town || address.village || address.county || '';
    const country = address.country || '';
    return place ? `${place}, ${country}` : country;
  } catch {
    return '';
  }
}

interface MapClickHandlerProps {
  onMapClick: (lat: number, lon: number) => void;
  markerRef: React.MutableRefObject<L.Marker | null>;
}

const MapClickHandler: React.FC<MapClickHandlerProps> = ({ onMapClick, markerRef }) => {
  const map = useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;

      if (markerRef.current) {
        markerRef.current.remove();
      }

      const customIcon = L.divIcon({
        className: 'map-marker-custom',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);
      markerRef.current = marker;

      onMapClick(lat, lng);
    },
  });

  return null;
};

const MapSelector: React.FC<MapSelectorProps> = ({
  onLocationSelect,
  selectedLocation,
}) => {
  const markerRef = useRef<L.Marker | null>(null);
  const [cityName, setCityName] = useState<string>('');
  const { loading: geoLoading, error: geoError } = useGeolocation();

  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const city = await reverseGeocode(lat, lon);
        setCityName(city);
        onLocationSelect(lat, lon, city);
      },
      () => {
        // silently ignore: geoError state from hook will show message
      }
    );
  }, [onLocationSelect]);

  const handleMapClick = useCallback(
    async (lat: number, lon: number) => {
      const city = await reverseGeocode(lat, lon);
      setCityName(city);
      onLocationSelect(lat, lon, city);
    },
    [onLocationSelect]
  );

  useEffect(() => {
    if (selectedLocation) {
      reverseGeocode(selectedLocation.lat, selectedLocation.lon).then(setCityName);
    }
  }, [selectedLocation]);

  const center: [number, number] = selectedLocation
    ? [selectedLocation.lat, selectedLocation.lon]
    : [20, 0];

  if (typeof window === 'undefined') {
    return (
      <div
        className="w-full rounded-xl"
        style={{ height: '60vh', backgroundColor: '#0f1f3d' }}
      />
    );
  }

  return (
    <div className="relative w-full rounded-xl overflow-hidden border border-cyan-glow/20">
      <div style={{ height: '60vh' }}>
        <MapContainer
          center={center}
          zoom={selectedLocation ? 8 : 2}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
            subdomains="abcd"
            maxZoom={19}
          />
          <MapClickHandler onMapClick={handleMapClick} markerRef={markerRef} />
        </MapContainer>
      </div>

      {/* City name overlay */}
      {cityName && (
        <div
          className="absolute bottom-4 left-4 z-[1000] flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium"
          style={{
            backgroundColor: 'rgba(10, 20, 40, 0.85)',
            border: '1px solid rgba(0, 217, 255, 0.3)',
            color: '#e0e0e0',
          }}
        >
          <MapPin size={14} style={{ color: '#00d9ff' }} aria-hidden="true" />
          {cityName}
        </div>
      )}

      {/* Geolocation button */}
      <button
        onClick={handleGeolocate}
        disabled={geoLoading}
        className="absolute bottom-4 right-4 z-[1000] flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:brightness-110 disabled:opacity-60"
        style={{
          backgroundColor: '#00d9ff',
          color: '#0a1428',
        }}
        title="Usar mi ubicación"
        aria-label="Usar mi ubicación actual"
      >
        <Navigation size={14} aria-hidden="true" />
        {geoLoading ? 'Buscando...' : 'Mi ubicación'}
      </button>

      {/* Geo error */}
      {geoError && (
        <div
          className="absolute top-4 left-1/2 -translate-x-1/2 z-[1000] px-3 py-2 rounded-lg text-sm"
          style={{
            backgroundColor: 'rgba(247, 37, 133, 0.15)',
            border: '1px solid rgba(247, 37, 133, 0.4)',
            color: '#f72585',
          }}
        >
          {geoError}
        </div>
      )}

      {/* Instructions overlay - shown when no location selected */}
      {!selectedLocation && (
        <div
          className="absolute top-4 left-4 z-[1000] px-3 py-2 rounded-lg text-xs font-mono"
          style={{
            backgroundColor: 'rgba(10, 20, 40, 0.8)',
            border: '1px solid rgba(0, 217, 255, 0.2)',
            color: '#a0a0a0',
          }}
        >
          Haz clic en el mapa para seleccionar ubicación
        </div>
      )}
    </div>
  );
};

export default MapSelector;
