import React, { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, History } from 'lucide-react';
import PredictionResults from '@/components/Results/PredictionResults';
import type { PredictionResult } from '@/types/starsight';

interface LocationState {
  result?: PredictionResult;
}

const Results: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState | null;
  const result = state?.result;

  useEffect(() => {
    if (!result) {
      navigate('/explorer', { replace: true });
    }
  }, [result, navigate]);

  if (!result) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Top bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1
            className="font-display font-bold text-2xl sm:text-3xl mb-1"
            style={{ color: '#e0e0e0' }}
          >
            Resultados de Visibilidad
          </h1>
          <p className="text-sm" style={{ color: '#a0a0a0' }}>
            Predicción generada con modelos de IA
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/explorer"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 no-underline hover:scale-105"
            style={{
              border: '1px solid rgba(0, 217, 255, 0.4)',
              color: '#00d9ff',
              backgroundColor: 'rgba(0, 217, 255, 0.08)',
            }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Nueva Búsqueda
          </Link>

          <Link
            to="/history"
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 no-underline hover:scale-105"
            style={{
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#a0a0a0',
              backgroundColor: 'rgba(255,255,255,0.04)',
            }}
          >
            <History size={16} aria-hidden="true" />
            Historial
          </Link>
        </div>
      </div>

      {/* Main results */}
      <PredictionResults result={result} />

      {/* Bottom navigation */}
      <div
        className="mt-10 pt-6 border-t flex flex-wrap items-center justify-between gap-4"
        style={{ borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <Link
          to="/explorer"
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 no-underline hover:brightness-110"
          style={{
            backgroundColor: '#00d9ff',
            color: '#0a1428',
          }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Nueva Búsqueda
        </Link>

        <p className="text-xs font-mono" style={{ color: '#a0a0a0' }}>
          {result.datetime_utc}
        </p>
      </div>
    </div>
  );
};

export default Results;
