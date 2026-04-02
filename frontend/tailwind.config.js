/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Original names (keep for backwards compat)
        'dark-bg': '#0a1428',
        'dark-secondary': '#2c1b47',
        'cyan-glow': '#00d9ff',
        gold: '#ffd700',
        lavender: '#c77dff',
        success: '#00ff41',
        warning: '#ff6b35',
        danger: '#f72585',
        // Space-prefixed aliases (v2 components)
        'space-dark': '#0a1428',
        'space-darker': '#2c1b47',
        'space-cyan': '#00d9ff',
        'space-gold': '#ffd700',
        'space-lavender': '#c77dff',
        'space-success': '#00ff41',
        'space-warning': '#ff6b35',
        'space-danger': '#f72585',
        'space-light': '#e0e0e0',
        'space-dim': '#a0a0a0',
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(0, 217, 255, 0.4)',
        'glow-sm': '0 0 10px rgba(0, 217, 255, 0.3)',
        'glow-gold': '0 0 20px rgba(255, 215, 0, 0.4)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
