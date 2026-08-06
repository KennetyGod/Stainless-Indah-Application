/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0A0A0A',
          card: '#141414',
          hover: '#1F1F1F',
          border: '#262626',
          borderActive: '#404040',
        },
        status: {
          green: '#10B981',
          orange: '#F59E0B',
          red: '#EF4444',
          blue: '#3B82F6',
          purple: '#8B5CF6',
        }
      },
      fontFamily: {
        heading: ['Outfit', 'sans-serif'],
        body: ['Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 20px rgba(16, 185, 129, 0.15)',
        glowRed: '0 0 20px rgba(239, 68, 68, 0.2)',
        glowBlue: '0 0 20px rgba(59, 130, 246, 0.2)',
        card: '0 8px 30px rgba(0, 0, 0, 0.6)',
      }
    },
  },
  plugins: [],
}
