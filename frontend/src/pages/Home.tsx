import React, { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Brain, Globe, Smartphone } from 'lucide-react';
import StarfieldAnimation from '@/components/Animations/StarfieldAnimation';
import { useAuth } from '@/hooks/useAuth';

const Constellation3D = lazy(() => import('@/components/Animations/Constellation3D'));

const FEATURED_CONSTELLATIONS = ['Orion', 'Ursa Major', 'Cassiopeia'] as const;

const FEATURES = [
  {
    icon: <Brain size={36} />,
    title: 'Deep Learning',
    desc: 'Ensemble de modelos entrenados con 2 años de datos astronómicos. Precisión >93%.',
    color: '#c77dff',
  },
  {
    icon: <Globe size={36} />,
    title: 'Datos en Tiempo Real',
    desc: 'Clima actual, posición solar y lunar calculados para tu ubicación exacta.',
    color: '#00d9ff',
  },
  {
    icon: <Smartphone size={36} />,
    title: 'Cualquier Dispositivo',
    desc: 'Diseñado para iPhone, iPad y desktop. Llévalo al campo de observación.',
    color: '#ffd700',
  },
];

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <div
      className="min-h-screen overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #0a1428 0%, #2c1b47 50%, #0a1428 100%)' }}
    >
      <StarfieldAnimation />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">

        {/* ── Hero ── */}
        <section className="flex flex-col items-center text-center pt-28 pb-20">
          <div
            className="inline-block px-4 py-1.5 rounded-full text-xs font-mono mb-6 border"
            style={{
              backgroundColor: 'rgba(0, 217, 255, 0.1)',
              borderColor: 'rgba(0, 217, 255, 0.3)',
              color: '#00d9ff',
            }}
          >
            ✦ Predicción con Inteligencia Artificial
          </div>

          <h1
            className="font-poppins font-extrabold text-5xl sm:text-6xl lg:text-7xl mb-6 leading-tight"
            style={{
              background: 'linear-gradient(135deg, #e0e0e0 0%, #00d9ff 50%, #c77dff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            StarSight
          </h1>

          <p
            className="text-lg sm:text-xl max-w-2xl mb-3"
            style={{ color: '#c0c0c0' }}
          >
            Descubre qué constelaciones puedes ver{' '}
            <span style={{ color: '#00d9ff', fontWeight: 600 }}>esta noche</span>{' '}
            desde cualquier lugar del mundo.
          </p>
          <p className="text-sm max-w-lg mb-10" style={{ color: '#808080' }}>
            Introduce tu ubicación, selecciona la hora y obtén predicciones precisas
            basadas en condiciones climáticas reales y modelos de Deep Learning.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate('/explorer')}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-poppins font-bold text-base transition-all duration-200 group"
              style={{
                backgroundColor: '#00d9ff',
                color: '#0a1428',
                boxShadow: '0 0 30px rgba(0, 217, 255, 0.35)',
              }}
              onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 0 45px rgba(0, 217, 255, 0.5)')}
              onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 0 30px rgba(0, 217, 255, 0.35)')}
            >
              Explorar el Cielo
              <ChevronRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
            </button>

            {!isAuthenticated && (
              <button
                onClick={() => navigate('/signup')}
                className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-poppins font-bold text-base border transition-all duration-200"
                style={{
                  borderColor: 'rgba(0, 217, 255, 0.5)',
                  color: '#00d9ff',
                  backgroundColor: 'rgba(0, 217, 255, 0.05)',
                }}
                onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'rgba(0, 217, 255, 0.12)')}
                onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'rgba(0, 217, 255, 0.05)')}
              >
                Crear cuenta gratis
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="flex gap-8 mt-14 flex-wrap justify-center">
            {[
              { value: '88', label: 'Constelaciones' },
              { value: '93%', label: 'Precisión ML' },
              { value: '24h', label: 'Predicciones' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <p
                  className="font-poppins font-extrabold text-2xl"
                  style={{ color: '#00d9ff' }}
                >
                  {value}
                </p>
                <p className="text-xs mt-0.5" style={{ color: '#606080' }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 3D Constellation cards ── */}
        <section className="pb-20">
          <p
            className="text-center text-xs font-mono uppercase tracking-widest mb-6"
            style={{ color: '#606080' }}
          >
            Constelaciones destacadas
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Suspense fallback={
              <div className="col-span-3 h-56 rounded-2xl border flex items-center justify-center"
                style={{ borderColor: 'rgba(0,217,255,0.15)', color: '#606080' }}>
                <span className="text-sm font-mono">Cargando constelaciones...</span>
              </div>
            }>
              {FEATURED_CONSTELLATIONS.map(name => (
                <Constellation3D
                  key={name}
                  name={name}
                  onClick={() => navigate('/explorer')}
                />
              ))}
            </Suspense>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="pb-24">
          <h2
            className="font-poppins font-bold text-2xl text-center mb-10"
            style={{ color: '#e0e0e0' }}
          >
            ¿Cómo funciona?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {FEATURES.map(({ icon, title, desc, color }) => (
              <div
                key={title}
                className="rounded-2xl p-6 border text-center"
                style={{
                  backgroundColor: 'rgba(44, 27, 71, 0.4)',
                  borderColor: 'rgba(255, 255, 255, 0.06)',
                }}
              >
                <div className="flex justify-center mb-4" style={{ color }}>
                  {icon}
                </div>
                <h3 className="font-poppins font-bold mb-2" style={{ color: '#e0e0e0' }}>
                  {title}
                </h3>
                <p className="text-sm" style={{ color: '#909090' }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA bottom ── */}
        <section className="pb-20 text-center">
          <div
            className="rounded-2xl p-10 border"
            style={{
              backgroundColor: 'rgba(0, 217, 255, 0.05)',
              borderColor: 'rgba(0, 217, 255, 0.2)',
            }}
          >
            <h2 className="font-poppins font-bold text-2xl mb-3" style={{ color: '#e0e0e0' }}>
              Empieza esta noche
            </h2>
            <p className="text-sm mb-6" style={{ color: '#a0a0a0' }}>
              No necesitas equipo especial — solo un cielo oscuro y StarSight.
            </p>
            <button
              onClick={() => navigate('/explorer')}
              className="px-8 py-3 rounded-xl font-poppins font-bold transition-all"
              style={{ backgroundColor: '#00d9ff', color: '#0a1428' }}
            >
              Ver el cielo ahora →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
