/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // never add 'dark' class — light only
  theme: {
    extend: {
      colors: {
        saffron: {
          50:  '#fff8f0',
          100: '#fff0dc',
          200: '#ffd9a8',
          300: '#ffbd6e',
          400: '#ff9c36',
          500: '#ff7f00',
          600: '#e06300',
          700: '#b84c00',
          800: '#8a3800',
          900: '#5e2700',
        },
        sacred: {
          gold:    '#d4af37',
          crimson: '#c0392b',
          lotus:   '#e91e8c',
          teal:    '#0d9488',
          saffron: '#ff7f00',
          cream:   '#fff8f0',
          turmeric:'#f5c518',
        },
      },
      fontFamily: {
        outfit: ['Outfit', 'sans-serif'],
        inter:  ['Inter',  'sans-serif'],
      },
      backgroundImage: {
        'sacred-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ff7f00' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'sacred': '0 4px 32px rgba(212,175,55,0.12), 0 1px 4px rgba(0,0,0,0.06)',
        'sacred-lg': '0 12px 60px rgba(212,175,55,0.15), 0 4px 16px rgba(0,0,0,0.08)',
        'saffron': '0 4px 32px rgba(255,127,0,0.15)',
        'card-hover': '0 30px 80px rgba(0,0,0,0.10), 0 2px 8px rgba(0,0,0,0.05)',
      },
      animation: {
        'sacred-spin': 'spin 20s linear infinite',
        'sacred-pulse': 'pulse 4s cubic-bezier(0.4,0,0.6,1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer-gold': 'shimmerGold 3s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmerGold: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
    },
  },
  plugins: [],
}
