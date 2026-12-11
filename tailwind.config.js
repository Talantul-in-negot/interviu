/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        mint: {
          50: '#f4faf2',
          100: '#eaf5e4',
          200: '#d2ecc7',
          300: '#b3dea0',
          400: '#8fcb76',
          500: '#6bb352',
          600: '#52923e',
          700: '#417432',
          800: '#365c2b',
          900: '#2d4b25',
          950: '#162613',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
