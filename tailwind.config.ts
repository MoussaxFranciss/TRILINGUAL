import type { Config } from 'tailwindcss';

export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Geist', 'system-ui', 'sans-serif']
      },
      colors: {
        brand: {
          violet: '#7C3AED',
          blue: '#3B82F6'
        }
      },
      boxShadow: {
        glass: '0 12px 50px -24px rgba(124,58,237,.5)'
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        }
      },
      animation: {
        shimmer: 'shimmer 1.2s linear infinite'
      }
    }
  },
  plugins: []
} satisfies Config;
