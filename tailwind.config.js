/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        wood: {
          50: '#FDF8F3',
          100: '#F5E6D3',
          200: '#E8D0B3',
          300: '#D4A574',
          400: '#C4956A',
          500: '#A67B5B',
          600: '#8B6914',
          700: '#6B4423',
          800: '#5D4037',
          900: '#4E342E',
          950: '#3E2723',
        },
        water: {
          50: '#E3F2FD',
          100: '#BBDEFB',
          200: '#90CAF9',
          300: '#64B5F6',
          400: '#42A5F5',
          500: '#2196F3',
          600: '#1E88E5',
          700: '#1976D2',
          800: '#1565C0',
          900: '#0D47A1',
        },
        rice: {
          50: '#FFFEF7',
          100: '#FFF8E1',
          200: '#FFECB3',
          300: '#FFE082',
          400: '#FFD54F',
          500: '#FFCA28',
        }
      },
      fontFamily: {
        'chinese': ['"Ma Shan Zheng"', '"Noto Sans SC"', 'cursive', 'sans-serif'],
        'sans': ['"Noto Sans SC"', 'sans-serif'],
      },
      boxShadow: {
        'wood': '0 4px 20px rgba(78, 52, 46, 0.4)',
        'wood-lg': '0 8px 30px rgba(78, 52, 46, 0.5)',
      },
      animation: {
        'pound': 'pound 0.1s ease-in-out',
        'water-flow': 'waterFlow 2s ease-in-out infinite',
      },
      keyframes: {
        pound: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(0.95)' },
        },
        waterFlow: {
          '0%, 100%': { opacity: 0.6 },
          '50%': { opacity: 1 },
        },
      },
    },
  },
  plugins: [],
};
