import { useState, useCallback } from 'react';
import { predictVisibility } from '@/utils/api';
import type { PredictRequest, PredictionResult } from '@/types/starsight';

interface UseStarSightAPIResult {
  data: PredictionResult | null;
  loading: boolean;
  error: string | null;
  predict: (req: PredictRequest) => Promise<void>;
  reset: () => void;
}

export function useStarSightAPI(): UseStarSightAPIResult {
  const [data, setData] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const predict = useCallback(async (req: PredictRequest) => {
    setLoading(true);
    setError(null);

    try {
      const result = await predictVisibility(req);
      setData(result);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Error desconocido al obtener la predicción.');
      }
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return { data, loading, error, predict, reset };
}

export default useStarSightAPI;
