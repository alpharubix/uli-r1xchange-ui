/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        r1x: {
          canvas: '#EEF2F7',
          surface: '#FFFFFF',
          border: '#D5DCE6',
          ink: '#1B2433',
          muted: '#5A6675',
          navy: '#12294D',
          uli: '#1D4077',
          ocen: '#0B7A69',
          crisp: '#2B62C9',
          giro: '#B4530A',
          danger: '#B3261E',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(18, 41, 77, 0.04), 0 4px 12px rgba(18, 41, 77, 0.04)',
        elevated: '0 8px 28px rgba(18, 41, 77, 0.12)',
      },
    },
  },
  plugins: [],
};
