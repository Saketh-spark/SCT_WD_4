import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        accent: '#7c3aed',
        accentLight: '#a78bfa',
        accentCyan: '#06b6d4',
        accentGreen: '#10b981',
        accentRed: '#ef4444',
        accentAmber: '#f59e0b',
        accentPink: '#ec4899',
        bgPrimary: '#0a0a0f',
        bgSecondary: '#0f0f1a',
        bgCard: 'rgba(255,255,255,0.03)',
        textSecondary: '#94a3b8',
        border: 'rgba(255,255,255,0.07)',
      },
      fontFamily: {
        grotesk: ['var(--font-space-grotesk)', 'sans-serif'],
        inter: ['var(--font-inter)', 'sans-serif'],
      },
      animation: {
        drift1: 'drift1 20s ease-in-out infinite alternate',
        drift2: 'drift2 18s ease-in-out infinite alternate',
        slideIn: 'slideIn 0.3s ease forwards',
        fadeUp: 'fadeUp 0.4s ease forwards',
        checkPop: 'checkPop 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards',
      },
      keyframes: {
        drift1: {
          '0%': { transform: 'translate(0px, 0px)' },
          '100%': { transform: 'translate(60px, 40px)' },
        },
        drift2: {
          '0%': { transform: 'translate(0px, 0px)' },
          '100%': { transform: 'translate(-50px, -40px)' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-20px)' },
          to: { opacity: '1', transform: 'none' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'none' },
        },
        checkPop: {
          '0%': { transform: 'scale(0)' },
          '60%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
