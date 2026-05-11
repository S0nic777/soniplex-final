/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        soniplex: {
          bg: '#050505',
          surface: '#111114',
          elevated: '#18181d',
          border: '#2a2a35',
          accent: '#facc15',
          'text-primary': '#f0eee8',
          'text-secondary': '#8a8a9a'
        }
      }
    }
  },
  plugins: []
};
