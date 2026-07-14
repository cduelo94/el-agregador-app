import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx,mdx}',
    './components/**/*.{ts,tsx}',
    './emails/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Georgia', '"Times New Roman"', 'serif'],
        sans: ['system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        paper: '#f4efe6',
        'paper-edge': '#e7dfce',
        ink: '#1a1a1a',
        accent: '#8b0000',
        'elpais': '#0063a5',
        'larazon': '#c8102e',
        'lavanguardia': '#1c3d7c',
        'abc': '#d8232a',
      },
    },
  },
  plugins: [],
}

export default config
