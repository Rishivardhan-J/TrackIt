import type { Config } from 'tailwindcss';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        bg: 'var(--bg)',
        surface: {
          1: 'var(--surface-1)',
          2: 'var(--surface-2)',
          3: 'var(--surface-3)',
        },
        border: {
          DEFAULT: 'var(--border)',
          strong: 'var(--border-strong)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          dim: 'var(--accent-dim)',
          line: 'var(--accent-line)',
        },
        safe: {
          DEFAULT: 'var(--safe)',
          bg: 'var(--safe-bg)',
        },
        warn: {
          DEFAULT: 'var(--warn)',
          bg: 'var(--warn-bg)',
        },
        danger: {
          DEFAULT: 'var(--danger)',
          bg: 'var(--danger-bg)',
        }
      },
      spacing: {
        '12': '12px',
        '16': '16px',
        '20': '20px',
        '24': '24px',
      },
      borderRadius: {
        DEFAULT: '8px',
        input: '8px',
        btn: '8px',
        card: '12px',
        badge: '6px',
      }
    },
  },
  plugins: [],
} satisfies Config;
