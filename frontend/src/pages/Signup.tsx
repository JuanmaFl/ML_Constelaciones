import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AlertCircle, Star } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const Signup: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setLoading(true);
    try {
      await signup(email, password, name || undefined);
      navigate('/explorer');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Error al crear cuenta';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    backgroundColor: 'rgba(10, 20, 40, 0.8)',
    borderColor: 'rgba(0, 217, 255, 0.3)',
    color: '#e0e0e0',
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 pt-20 pb-8"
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
          <div className="text-center">
            <div className="flex justify-center mb-3">
              <Star size={36} style={{ color: '#00d9ff' }} fill="rgba(0,217,255,0.2)" />
            </div>
            <h1 className="text-3xl font-poppins font-bold" style={{ color: '#e0e0e0' }}>
              Crear cuenta
            </h1>
            <p className="text-sm mt-1" style={{ color: '#a0a0a0' }}>
              Guarda tu historial y constelaciones favoritas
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
            {[
              { label: 'Nombre (opcional)', value: name, setter: setName, type: 'text', placeholder: 'Tu nombre', autoComplete: 'name' },
              { label: 'Email', value: email, setter: setEmail, type: 'email', placeholder: 'tu@email.com', autoComplete: 'email' },
              { label: 'Contraseña', value: password, setter: setPassword, type: 'password', placeholder: '••••••••', autoComplete: 'new-password' },
              { label: 'Confirmar contraseña', value: confirm, setter: setConfirm, type: 'password', placeholder: '••••••••', autoComplete: 'new-password' },
            ].map(({ label, value, setter, type, placeholder, autoComplete }) => (
              <div key={label}>
                <label className="block text-sm font-medium mb-2" style={{ color: '#e0e0e0' }}>
                  {label}
                </label>
                <input
                  type={type}
                  value={value}
                  onChange={e => setter(e.target.value)}
                  required={label !== 'Nombre (opcional)'}
                  autoComplete={autoComplete}
                  placeholder={placeholder}
                  className="w-full px-4 py-3 rounded-xl border transition-colors focus:outline-none"
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#00d9ff')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(0, 217, 255, 0.3)')}
                />
              </div>
            ))}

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
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </form>

          <div className="text-center">
            <p className="text-sm" style={{ color: '#a0a0a0' }}>
              ¿Ya tienes cuenta?{' '}
              <Link to="/login" className="font-medium hover:underline" style={{ color: '#00d9ff' }}>
                Iniciar sesión
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
