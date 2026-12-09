/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#174D38',
          50: '#eef5f1',
          100: '#d8e8de',
          200: '#b3d1c0',
          300: '#85b69b',
          400: '#549875',
          500: '#2f7a58',
          600: '#174D38',
          700: '#123d2d',
          800: '#0d2e22',
          900: '#082018',
        },
        sage: {
          DEFAULT: '#A7C4A0',
          100: '#e6efe3',
          200: '#cfe0ca',
          300: '#A7C4A0',
          400: '#8ab081',
          500: '#6d9964',
        },
        mountain: {
          DEFAULT: '#547E9A',
          100: '#e3ecf2',
          200: '#c2d6e3',
          300: '#93b3c9',
          400: '#547E9A',
          500: '#40637c',
          600: '#2f4b5f',
        },
        cream: {
          DEFAULT: '#F5F2E9',
          dark: '#ece7d8',
        },
        charcoal: {
          DEFAULT: '#202B26',
          soft: '#3a473f',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        clay: '0 10px 30px -8px rgba(23,77,56,0.25), inset 0 -3px 6px rgba(23,77,56,0.06), inset 0 2px 3px rgba(255,255,255,0.8)',
        'clay-sm': '0 4px 14px -4px rgba(23,77,56,0.2), inset 0 -2px 4px rgba(23,77,56,0.05), inset 0 2px 3px rgba(255,255,255,0.7)',
        glass: '0 8px 32px rgba(23,43,38,0.18)',
        'glass-lg': '0 20px 60px rgba(23,43,38,0.25)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(18px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'page-enter': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'mist-drift': {
          '0%, 100%': { transform: 'translateX(-3%) translateY(0)' },
          '50%': { transform: 'translateX(3%) translateY(-6px)' },
        },
        'ken-burns': {
          '0%': { transform: 'scale(1.02)' },
          '50%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1.02)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s ease-out both',
        'float-slow': 'float-slow 6s ease-in-out infinite',
        'page-enter': 'page-enter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'mist-drift': 'mist-drift 14s ease-in-out infinite',
        'ken-burns': 'ken-burns 26s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
