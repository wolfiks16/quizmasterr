/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/renderer/**/*.{html,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Bebas Neue"', 'Impact', 'sans-serif']
      },
      colors: {
        sand: {
          50: '#fdf8ee',
          100: '#f8edd0',
          200: '#f0d99a',
          300: '#e6c065',
          400: '#dca73c',
          500: '#c98a23',
          600: '#a76c1c',
          700: '#86531a',
          800: '#6b421b',
          900: '#58371b'
        }
      }
    }
  },
  plugins: []
}
