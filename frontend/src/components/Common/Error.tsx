import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorProps {
  message: string;
  onRetry?: () => void;
}

const Error: React.FC<ErrorProps> = ({ message, onRetry }) => {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 p-8 rounded-xl border"
      style={{
        backgroundColor: 'rgba(247, 37, 133, 0.08)',
        borderColor: 'rgba(247, 37, 133, 0.4)',
      }}
      role="alert"
    >
      <div
        className="w-12 h-12 flex items-center justify-center rounded-full"
        style={{ backgroundColor: 'rgba(247, 37, 133, 0.15)' }}
      >
        <AlertTriangle size={24} style={{ color: '#f72585' }} aria-hidden="true" />
      </div>

      <div className="text-center">
        <h3 className="font-semibold text-lg mb-1" style={{ color: '#f72585' }}>
          Algo salió mal
        </h3>
        <p className="text-sm" style={{ color: '#a0a0a0' }}>
          {message}
        </p>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200 hover:brightness-110 active:scale-95"
          style={{
            backgroundColor: 'rgba(247, 37, 133, 0.2)',
            color: '#f72585',
            border: '1px solid rgba(247, 37, 133, 0.4)',
          }}
        >
          <RefreshCw size={16} aria-hidden="true" />
          Intentar de nuevo
        </button>
      )}
    </div>
  );
};

export default Error;
