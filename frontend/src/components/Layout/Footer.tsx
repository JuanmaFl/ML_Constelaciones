import React from 'react';
import { Github, Twitter, Star } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer
      className="w-full mt-auto py-6 px-4"
      style={{
        backgroundColor: 'rgba(10, 20, 40, 0.9)',
        borderTop: '1px solid rgba(0, 217, 255, 0.15)',
      }}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Star size={14} style={{ color: '#00d9ff' }} fill="rgba(0, 217, 255, 0.5)" aria-hidden="true" />
          <span className="text-sm font-mono" style={{ color: '#a0a0a0' }}>
            StarSight &copy; 2026{' '}
            <span style={{ color: '#00d9ff' }}>|</span> Powered by Deep Learning
          </span>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm transition-colors duration-200 no-underline"
            style={{ color: '#a0a0a0' }}
            aria-label="GitHub"
          >
            <Github size={16} aria-hidden="true" />
            <span className="desktop-only">GitHub</span>
          </a>
          <a
            href="https://twitter.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-sm transition-colors duration-200 no-underline"
            style={{ color: '#a0a0a0' }}
            aria-label="Twitter"
          >
            <Twitter size={16} aria-hidden="true" />
            <span className="desktop-only">Twitter</span>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
