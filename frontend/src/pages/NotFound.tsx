import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ArrowLeft } from 'lucide-react';

const NotFound: React.FC = () => {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
      style={{ minHeight: 'calc(100vh - 64px)' }}
    >
      <div
        className="w-20 h-20 flex items-center justify-center rounded-full mb-6 animate-pulse-glow"
        style={{
          backgroundColor: 'rgba(247, 37, 133, 0.1)',
          border: '1px solid rgba(247, 37, 133, 0.3)',
        }}
        aria-hidden="true"
      >
        <Star size={36} style={{ color: '#f72585' }} />
      </div>

      <h1
        className="font-display font-black text-6xl mb-3"
        style={{ color: '#00d9ff' }}
      >
        404
      </h1>
      <h2
        className="font-display font-bold text-xl mb-3"
        style={{ color: '#e0e0e0' }}
      >
        Página no encontrada
      </h2>
      <p className="text-sm mb-8 max-w-sm" style={{ color: '#a0a0a0' }}>
        La página que buscas no existe o ha sido movida a otro lugar en el
        universo.
      </p>

      <Link
        to="/"
        className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 no-underline hover:brightness-110 hover:scale-105"
        style={{
          backgroundColor: '#00d9ff',
          color: '#0a1428',
        }}
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Volver al Inicio
      </Link>
    </div>
  );
};

export default NotFound;
