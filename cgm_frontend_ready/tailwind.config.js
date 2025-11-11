/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#5b8cff',
          600: '#4277ff'
        },
        neon: '#39ffb0',
        accent: '#6f5cff',
      },
      boxShadow: {
        'neon-sm': '0 6px 18px rgba(91,140,255,0.15), 0 0 18px rgba(99,102,241,0.08)',
        'glass': '0 6px 30px rgba(16,24,40,0.08)'
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
