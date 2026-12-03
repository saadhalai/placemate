/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif']
      },
      colors: {
        navy: {
          950: '#071426',
          900: '#0B1F3A',
          800: '#102A4C',
          700: '#1A3A63'
        },
        royal: {
          700: '#1D4ED8',
          600: '#2563EB',
          500: '#3B82F6',
          50: '#EFF6FF'
        }
      }
    }
  },
  plugins: []
};
