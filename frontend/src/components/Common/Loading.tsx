import React from 'react';

interface LoadingProps {
  overlay?: boolean;
  message?: string;
}

const Loading: React.FC<LoadingProps> = ({
  overlay = false,
  message = 'Calculando visibilidad...',
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Constellation spinner SVG */}
      <div className="animate-rotate" style={{ width: 64, height: 64 }}>
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Lines connecting stars */}
          <line x1="32" y1="8" x2="8" y2="52" stroke="#00d9ff" strokeWidth="1.5" strokeOpacity="0.7" />
          <line x1="32" y1="8" x2="56" y2="52" stroke="#00d9ff" strokeWidth="1.5" strokeOpacity="0.7" />
          <line x1="8" y1="52" x2="56" y2="52" stroke="#00d9ff" strokeWidth="1.5" strokeOpacity="0.7" />
          {/* Extra lines for more constellation look */}
          <line x1="32" y1="8" x2="32" y2="52" stroke="#00d9ff" strokeWidth="1" strokeOpacity="0.3" />
          {/* Star dots */}
          <circle cx="32" cy="8" r="4" fill="#00d9ff" />
          <circle cx="8" cy="52" r="3" fill="#c77dff" />
          <circle cx="56" cy="52" r="3" fill="#c77dff" />
          <circle cx="32" cy="52" r="2.5" fill="#ffd700" strokeOpacity="0.6" />
        </svg>
      </div>

      <div className="text-center">
        <p
          className="font-mono text-sm"
          style={{ color: '#00d9ff', letterSpacing: '0.05em' }}
        >
          {message}
        </p>
        <div className="flex gap-1 justify-center mt-2">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="inline-block w-1.5 h-1.5 rounded-full animate-pulse-glow"
              style={{
                backgroundColor: '#00d9ff',
                animationDelay: `${i * 200}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  if (overlay) {
    return (
      <div
        className="fixed inset-0 flex items-center justify-center z-50"
        style={{ backgroundColor: 'rgba(10, 20, 40, 0.92)' }}
        role="status"
        aria-label={message}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      className="flex items-center justify-center p-8"
      role="status"
      aria-label={message}
    >
      {content}
    </div>
  );
};

export default Loading;
