/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-blue': {
          DEFAULT: '#1C578F',
          50: '#e8eef4',
          100: '#c5d4e4',
          200: '#9fb7d2',
          300: '#799abf',
          400: '#5c84b1',
          500: '#3f6ea3',
          600: '#1C578F',
          700: '#164875',
          800: '#113a5c',
          900: '#0c2b42',
        },
        'brand-green': {
          DEFAULT: '#4C9A32',
          50: '#ecf5e8',
          100: '#cce5c2',
          200: '#a9d399',
          300: '#86c170',
          400: '#6cb352',
          500: '#4C9A32',
          600: '#3d7d28',
          700: '#2e5f1e',
          800: '#1f4114',
          900: '#10230a',
        },
        /* Text on dark (brand blue/green) - soft blue-white matching the site */
        'brand-on-dark': '#eef6fc',
      },
    },
  },
  plugins: [],
}


