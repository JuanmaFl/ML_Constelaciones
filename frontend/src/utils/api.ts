import axios from 'axios';
import { API_URL } from './constants';
import type { PredictRequest, PredictionResult, WeatherData } from '@/types/starsight';

const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function predictVisibility(request: PredictRequest): Promise<PredictionResult> {
  const response = await apiClient.post<PredictionResult>('/predict', request);
  return response.data;
}

export async function fetchWeatherPreview(
  lat: number,
  lon: number,
  date: string,
  hour: number
): Promise<WeatherData> {
  const response = await apiClient.get<WeatherData>('/weather-preview', {
    params: { lat, lon, date, hour },
  });
  return response.data;
}

export async function fetchHistory(
  limit = 20
): Promise<{ count: number; history: unknown[] }> {
  const response = await apiClient.get<{ count: number; history: unknown[] }>('/history', {
    params: { limit },
  });
  return response.data;
}

export async function fetchConstellations(): Promise<unknown> {
  const response = await apiClient.get('/constellations');
  return response.data;
}

export async function healthCheck(): Promise<boolean> {
  try {
    await apiClient.get('/');
    return true;
  } catch {
    return false;
  }
}
