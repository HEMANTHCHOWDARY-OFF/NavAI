/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        admin: {
          sidebar: '#FFFFFF',
          sidebarDark: '#0A0A0A',
          sidebarHover: '#F2F0ED',
          accent: '#2F6B4F',
          accentHover: '#23533c',
          accentDark: '#FF7028',
          accentDarkHover: '#FF9B32',
          bg: '#FAF9F7',
          bgDark: '#050505',
          card: '#FFFFFF',
          cardDark: '#111111',
          border: '#DDE3DD',
          borderDark: 'rgba(255, 255, 255, 0.10)',
        },
        'cinematic-bg': '#050505',
        'cinematic-secondary': '#0A0A0A',
        'cinematic-surface': '#111111',
        'cinematic-card': '#171514',
        'cinematic-orange': '#FF7028',
        'cinematic-amber': '#FF9B32',
        'cinematic-gold': '#FFD078',
        'cinematic-text-main': '#F5F3F0',
        'cinematic-text-muted': '#B2ADA7',
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
