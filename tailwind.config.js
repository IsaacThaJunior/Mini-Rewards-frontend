/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"DM Serif Display"', 'serif'],
        body: ['Epilogue', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      colors: {
        bg: '#0b0c0f',
        surface: '#13151a',
        surface2: '#1c1f27',
        border: '#272b36',
        accent: '#c8f04a',
        'accent-hover': '#d9ff5c',
        muted: '#6b7280',
        'text-primary': '#e8eaf0',
        'text-secondary': '#9ca3af',
        danger: '#f87171',
        success: '#4ade80',
        warn: '#fbbf24',
      },
    },
  },
  plugins: [],
}
