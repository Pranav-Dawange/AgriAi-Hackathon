/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Agricultural theme colors
        earth: {
          50: '#fdf8f0',
          100: '#faecc8',
          200: '#f5d991',
          300: '#efc55a',
          400: '#e9b12f',
          500: '#d4941a',
          600: '#b8710f',
          700: '#975411',
          800: '#7c4516',
          900: '#663a16'
        },
        sage: {
          50: '#f4f7f0',
          100: '#e6efdc',
          200: '#cfe0bb',
          300: '#b0cb90',
          400: '#91b56a',
          500: '#769e4f',
          600: '#5c7d3c',
          700: '#486231',
          800: '#3b5029',
          900: '#334326'
        },
        harvest: {
          50: '#fefbe8',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f'
        },
        soil: {
          50: '#f9f7f4',
          100: '#f0eae0',
          200: '#e0d3c1',
          300: '#cdb89c',
          400: '#b89c78',
          500: '#a6825f',
          600: '#956f53',
          700: '#7d5c47',
          800: '#674c3e',
          900: '#564135'
        },
        brand: {
          emerald: {
            50: '#ecfdf5',
            100: '#d1fae5',
            200: '#a7f3d0',
            300: '#6ee7b7',
            400: '#34d399',
            500: '#10b981',
            600: '#059669',
            700: '#047857',
            800: '#065f46',
            900: '#064e3b'
          },
          slate: {
            800: '#1f2937',
            900: '#0f172a'
          }
        }
      },
      fontFamily: {
        'agri': ['Georgia', 'Times New Roman', 'serif'],
        'display': ['Inter', 'system-ui', 'sans-serif']
      },
      backgroundImage: {
        'farm-gradient': 'linear-gradient(135deg, #f4f7f0 0%, #e6efdc 50%, #cfe0bb 100%)',
        'earth-gradient': 'linear-gradient(135deg, #fdf8f0 0%, #faecc8 50%, #f5d991 100%)',
        'harvest-gradient': 'linear-gradient(135deg, #fefbe8 0%, #fef3c7 50%, #fde68a 100%)'
      }
    },
  },
  plugins: [],
};
