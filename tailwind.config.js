/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/renderer/**/*.{js,jsx,ts,tsx,html}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        win: {
          blue: '#0078D4',
          'blue-light': '#106EBE',
          'blue-dark': '#005A9E',
          bg: '#1C1C1C',
          'bg-secondary': '#2C2C2C',
          'bg-tertiary': '#383838',
          surface: 'rgba(255,255,255,0.05)',
          border: 'rgba(255,255,255,0.08)',
          text: '#FFFFFF',
          'text-secondary': 'rgba(255,255,255,0.6)',
          'text-disabled': 'rgba(255,255,255,0.3)',
          // Light mode
          'bg-light': '#F3F3F3',
          'bg-secondary-light': '#FFFFFF',
          'surface-light': 'rgba(0,0,0,0.03)',
          'border-light': 'rgba(0,0,0,0.08)',
          'text-light': '#1A1A1A',
          'text-secondary-light': 'rgba(0,0,0,0.6)',
        },
        protocol: {
          bluetooth: '#0078D4',
          quickshare: '#4CAF50',
          airdrop: '#FF9500',
        },
        status: {
          success: '#107C10',
          error: '#C42B1C',
          warning: '#F7630C',
          info: '#0078D4',
        }
      },
      fontFamily: {
        sans: ['Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        'win': '8px',
        'win-lg': '12px',
        'win-xl': '16px',
      },
      backdropBlur: {
        'win': '20px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.2s ease-out',
        'progress': 'progress 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        progress: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
}
