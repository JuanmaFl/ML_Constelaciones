import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AlertCircle, Star } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/explorer');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Error al iniciar sesión';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 pt-20"
      style={{ background: 'linear-gradient(to bottom, #0a1428, #2c1b47, #0a1428)' }}
    >
      <div className="w-full max-w-md">
        <div
          className="rounded-2xl p-8 space-y-6 border"
          style={{
            backgroundColor: 'rgba(44, 27, 71, 0.8)',
            borderColor: 'rgba(0, 217, 255, 0.3)',
          }}
        >
          {/* Logo */}
          <div className="text-center">
            <div className="flex justify-center mb-3">
              <Star size={36} style={{ color: '#00d9ff' }} fill="rgba(0,217,255,0.2)" />
            </div>
            <h1 className="text-3xl font-poppins font-bold" style={{ color: '#e0e0e0' }}>
              StarSight
            </h1>
            <p className="text-sm mt-1" style={{ color: '#a0a0a0' }}>
              Inicia sesión para explorar constelaciones
            </p>
          </div>

          {error && (
            <div
              className="flex gap-3 p-4 rounded-xl border"
              style={{
                backgroundColor: 'rgba(247, 37, 133, 0.1)',
                borderColor: 'rgba(247, 37, 133, 0.4)',
              }}
            >
              <AlertCircle size={18} style={{ color: '#f72585', flexShrink: 0, marginTop: 1 }} />
              <p className="text-sm" style={{ color: '#f72585' }}>
                {error}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#e0e0e0' }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="tu@email.com"
                className="w-full px-4 py-3 rounded-xl border transition-colors focus:outline-none"
                style={{
                  backgroundColor: 'rgba(10, 20, 40, 0.8)',
                  borderColor: 'rgba(0, 217, 255, 0.3)',
                  color: '#e0e0e0',
                }}
                onFocus={e => (e.target.style.borderColor = '#00d9ff')}
                onBlur={e => (e.target.style.borderColor = 'rgba(0, 217, 255, 0.3)')}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2" style={{ color: '#e0e0e0' }}>
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border transition-colors focus:outline-none"
                style={{
                  backgroundColor: 'rgba(10, 20, 40, 0.8)',
                  borderColor: 'rgba(0, 217, 255, 0.3)',
                  color: '#e0e0e0',
                }}
                onFocus={e => (e.target.style.borderColor = '#00d9ff')}
                onBlur={e => (e.target.style.borderColor = 'rgba(0, 217, 255, 0.3)')}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-poppins font-bold text-base transition-all duration-200 disabled:opacity-50"
              style={{
                backgroundColor: '#00d9ff',
                color: '#0a1428',
                boxShadow: '0 0 20px rgba(0, 217, 255, 0.3)',
              }}
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </form>

          <div className="text-center">
            <p className="text-sm" style={{ color: '#a0a0a0' }}>
              ¿No tienes cuenta?{' '}
              <Link
                to="/signup"
                className="font-medium hover:underline"
                style={{ color: '#00d9ff' }}
              >
                Regístrate gratis
              </Link>
            </p>
          </div>

          <div className="pt-2 border-t" style={{ borderColor: 'rgba(0, 217, 255, 0.1)' }}>
            <p className="text-center text-xs" style={{ color: '#a0a0a0' }}>
              También puedes{' '}
              <Link to="/explorer" className="hover:underline" style={{ color: '#00d9ff' }}>
                explorar sin cuenta
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
