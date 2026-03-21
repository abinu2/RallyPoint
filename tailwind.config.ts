import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design-token colors — map Tailwind utilities to CSS custom properties
        co: {
          bg:       'var(--co-bg)',
          'bg-2':   'var(--co-bg-2)',
          'bg-3':   'var(--co-bg-3)',
          'bg-inv': 'var(--co-bg-inv)',
          text:     'var(--co-text)',
          'text-2': 'var(--co-text-2)',
          'text-3': 'var(--co-text-3)',
          'text-inv': 'var(--co-text-inv)',
          border:   'var(--co-border)',
          'border-2': 'var(--co-border-2)',
          brand:    'var(--co-brand)',
          'brand-h': 'var(--co-brand-h)',
          'brand-bg': 'var(--co-brand-bg)',
          'brand-bg2': 'var(--co-brand-bg2)',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans:  ['var(--font-sans)',  'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card:       '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 16px rgba(0,0,0,0.10), 0 8px 32px rgba(0,0,0,0.06)',
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to:   { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to:   { height: '0' },
        },
        'fade-in': {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        'slide-up': {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'none' },
        },
        'spin-slow': {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.25s cubic-bezier(0.16,1,0.3,1)',
        'accordion-up':   'accordion-up 0.25s cubic-bezier(0.16,1,0.3,1)',
        'fade-in':        'fade-in 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'slide-up':       'slide-up 0.5s cubic-bezier(0.16,1,0.3,1) both',
        'spin-slow':      'spin-slow 12s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
} satisfies Config

export default config
