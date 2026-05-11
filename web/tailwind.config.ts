import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        soniplex: {
          bg: '#0a0a0b',
          surface: '#111114',
          elevated: '#18181d',
          border: '#2a2a35',
          accent: '#e8b84b',
          'accent-dim': '#b8922a',
          'text-primary': '#f0eee8',
          'text-secondary': '#8a8a9a',
          success: '#4caf82',
          error: '#e05252',
          info: '#5b9cf6',
        }
      }
    },
  },
  plugins: [],
};
export default config;