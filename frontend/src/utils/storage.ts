import type { HistoryEntry, FavoriteConstellation } from '@/types/starsight';
import { MAX_HISTORY } from './constants';

const HISTORY_KEY = 'starsight_history';
const FAVORITES_KEY = 'starsight_favorites';

export function saveHistory(entry: HistoryEntry): void {
  try {
    const history = getHistory();
    const updated = [entry, ...history].slice(0, MAX_HISTORY);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save history:', err);
  }
}

export function getHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryEntry[];
  } catch {
    return [];
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (err) {
    console.warn('Failed to clear history:', err);
  }
}

export function saveFavorite(constellation: FavoriteConstellation): void {
  try {
    const favorites = getFavorites();
    const alreadyExists = favorites.some(
      (f) => f.abbreviation === constellation.abbreviation
    );
    if (!alreadyExists) {
      const updated = [...favorites, constellation];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    }
  } catch (err) {
    console.warn('Failed to save favorite:', err);
  }
}

export function removeFavorite(abbreviation: string): void {
  try {
    const favorites = getFavorites().filter(
      (f) => f.abbreviation !== abbreviation
    );
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch (err) {
    console.warn('Failed to remove favorite:', err);
  }
}

export function getFavorites(): FavoriteConstellation[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as FavoriteConstellation[];
  } catch {
    return [];
  }
}

export function isFavorite(abbreviation: string): boolean {
  return getFavorites().some((f) => f.abbreviation === abbreviation);
}
