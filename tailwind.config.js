/** @type {import('tailwindcss').Config} */
export default {
  presets: [
    require('./tailwind.config.js')
  ],
  content: ['./client/index.html', './client/src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0f0f11',
          surface: '#18181b',
          border: '#27272a',
          hover: '#1f1f23'
        },
        accent: {
          purple: '#8b5cf6',
          'purple-light': '#a78bfa',
          'purple-dark': '#7c3aed'
        }
      }
    }
  },
  plugins: []
};
