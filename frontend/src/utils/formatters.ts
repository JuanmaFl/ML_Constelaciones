import { COLORS } from './constants';

const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export function formatDate(dateStr: string): string {
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    return `${day} ${MONTHS_ES[month - 1]} ${year}`;
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string, hour: number): string {
  try {
    const formatted = formatDate(dateStr);
    const hourStr = hour.toString().padStart(2, '0');
    return `${formatted}, ${hourStr}:00 UTC`;
  } catch {
    return `${dateStr} ${hour}:00 UTC`;
  }
}

export function formatProbability(prob: number): string {
  return `${Math.round(prob * 100)}%`;
}

export function formatAltitude(deg: number): string {
  return `${Math.round(deg)}°`;
}

export function formatCompass(dir: string, az: number): string {
  return `${dir} (${Math.round(az)}°)`;
}

export function getMoonPhaseLabel(phase: number): string {
  // phase is 0-1, 0 = new moon, 0.5 = full moon
  if (phase < 0.0625) return 'Luna Nueva 🌑';
  if (phase < 0.1875) return 'Creciente Cóncava 🌒';
  if (phase < 0.3125) return 'Cuarto Creciente 🌓';
  if (phase < 0.4375) return 'Creciente Gibosa 🌔';
  if (phase < 0.5625) return 'Luna Llena 🌕';
  if (phase < 0.6875) return 'Menguante Gibosa 🌖';
  if (phase < 0.8125) return 'Cuarto Menguante 🌗';
  if (phase < 0.9375) return 'Menguante Cóncava 🌘';
  return 'Luna Nueva 🌑';
}

export function getVisibilityLabel(prob: number): string {
  if (prob >= 0.75) return 'Excelente';
  if (prob >= 0.5) return 'Buena';
  if (prob >= 0.25) return 'Regular';
  return 'Baja';
}

export function getVisibilityColor(prob: number): string {
  if (prob >= 0.75) return COLORS.success;
  if (prob >= 0.5) return COLORS.cyan;
  if (prob >= 0.25) return COLORS.warning;
  return COLORS.danger;
}
