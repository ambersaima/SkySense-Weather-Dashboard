/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: { fontFamily: { sans: ['DM Sans', 'sans-serif'] }, colors: { ink: '#171a2c', muted: '#8c91a5', violet: '#5b5ce2' } } },
  plugins: [],
}
