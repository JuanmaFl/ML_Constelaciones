export interface Constellation {
  name: string;
  abbreviation: string;
  visibility_probability: number;
  altitude_deg: number;
  azimuth_deg: number;
  compass_direction: string;
}

export interface WeatherData {
  cloud_cover: number;
  humidity: number;
  temperature: number;
  precipitation: number;
  pressure: number;
  moon_phase: number;
  sun_altitude: number;
}

export interface PredictionResult {
  location: { latitude: number; longitude: number; elevation: number };
  datetime_utc: string;
  weather: WeatherData;
  constellations: Constellation[];
  sky_quality_score: number;
}

export interface PredictRequest {
  latitude: number;
  longitude: number;
  date: string;
  hour: number;
  elevation?: number;
}

export interface HistoryEntry {
  id: number;
  lat: number;
  lon: number;
  date: string;
  hour: number;
  results: Constellation[];
  created_at: string;
}

export interface FavoriteConstellation {
  abbreviation: string;
  name: string;
  savedAt: string;
}
