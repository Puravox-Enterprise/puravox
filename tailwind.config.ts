import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Daylight Studio Public Palette
        bone:           '#F8FAFC',
        sand:           '#E2E8F0',
        ink:            '#0F172A',
        steel:          '#475569',
        'pv-blue':      '#2563EB',
        'pv-blue-dark': '#1D4ED8',
        'pv-blue-light':'#EFF6FF',
        'pv-teal':      '#0D9488',
        'pv-indigo':    '#4F46E5',

        // Daylight Studio Portal & Admin Console Palette
        'adm-bg':      '#F8FAFC',
        'adm-surface': '#F1F5F9',
        'adm-card':    '#FFFFFF',
        'adm-border':  '#E2E8F0',
        'adm-text':    '#0F172A',
        'adm-muted':   '#64748B',
        'adm-accent':  '#2563EB',
        'adm-cyan':    '#0D9488',
        'adm-green':   '#059669',
        'adm-amber':   '#D97706',
        'adm-red':     '#DC2626',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        body:    ['var(--font-body)',    'sans-serif'],
      },
      fontSize: {
        '8xl':  ['6rem',   { lineHeight: '1',    letterSpacing: '-0.04em' }],
        '9xl':  ['8rem',   { lineHeight: '1',    letterSpacing: '-0.05em' }],
        '10xl': ['10rem',  { lineHeight: '1',    letterSpacing: '-0.05em' }],
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease forwards',
        'ticker':  'ticker 30s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        ticker: {
          '0%':   { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
