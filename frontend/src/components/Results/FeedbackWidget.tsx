import React, { useState } from 'react';
import { Smile, Frown, X } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '@/utils/constants';

interface Props {
  predictionId: number;
  constellation: string;
  onClose: () => void;
}

const FeedbackWidget: React.FC<Props> = ({ predictionId, constellation, onClose }) => {
  const [saw, setSaw] = useState<boolean | null>(null);
  const [confidence, setConfidence] = useState(7);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (saw === null) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      await axios.post(
        `${API_URL}/feedback`,
        { prediction_id: predictionId, constellation, user_saw_it: saw, confidence, notes },
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      setDone(true);
      setTimeout(onClose, 1500);
    } catch {
      // Silently close on error — feedback is best-effort
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed bottom-4 right-4 z-[1500] rounded-2xl border p-5 w-80 shadow-2xl"
      style={{
        backgroundColor: '#0a1428',
        borderColor: 'rgba(0, 217, 255, 0.4)',
        boxShadow: '0 0 30px rgba(0, 217, 255, 0.15)',
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-poppins font-bold text-sm" style={{ color: '#e0e0e0' }}>
          {done ? '¡Gracias! 🌟' : `¿Viste ${constellation}?`}
        </h3>
        <button onClick={onClose} className="p-1 rounded" style={{ color: '#a0a0a0' }}>
          <X size={16} />
        </button>
      </div>

      {done ? (
        <p className="text-sm" style={{ color: '#00ff41' }}>
          Feedback guardado. Ayuda a mejorar el modelo.
        </p>
      ) : (
        <>
          <p className="text-xs mb-4" style={{ color: '#a0a0a0' }}>
            Tu respuesta mejora la precisión de nuestro modelo de IA.
          </p>

          <div className="flex gap-2 mb-4">
            {[
              { val: true, label: 'Sí', icon: <Smile size={16} />, color: '#00ff41' },
              { val: false, label: 'No', icon: <Frown size={16} />, color: '#f72585' },
            ].map(({ val, label, icon, color }) => (
              <button
                key={label}
                onClick={() => setSaw(val)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium border transition-all"
                style={{
                  borderColor: saw === val ? color : 'rgba(255,255,255,0.15)',
                  backgroundColor: saw === val ? `${color}20` : 'transparent',
                  color: saw === val ? color : '#a0a0a0',
                }}
              >
                {icon} {label}
              </button>
            ))}
          </div>

          {saw !== null && (
            <>
              <div className="mb-3">
                <div className="flex justify-between text-xs mb-1" style={{ color: '#a0a0a0' }}>
                  <span>Certeza</span>
                  <span>{confidence}/10</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={confidence}
                  onChange={e => setConfidence(Number(e.target.value))}
                  className="w-full accent-cyan-400"
                  style={{ accentColor: '#00d9ff' }}
                />
              </div>
              <textarea
                placeholder="Notas opcionales..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 rounded-lg text-xs border mb-3 focus:outline-none resize-none"
                style={{
                  backgroundColor: 'rgba(44, 27, 71, 0.5)',
                  borderColor: 'rgba(0, 217, 255, 0.2)',
                  color: '#e0e0e0',
                }}
              />
            </>
          )}

          <button
            onClick={handleSubmit}
            disabled={saw === null || loading}
            className="w-full py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
            style={{ backgroundColor: '#00d9ff', color: '#0a1428' }}
          >
            {loading ? 'Enviando...' : 'Enviar feedback'}
          </button>
        </>
      )}
    </div>
  );
};

export default FeedbackWidget;
