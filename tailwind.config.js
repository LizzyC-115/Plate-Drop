/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cardinal: '#8C1515',
        'cardinal-dark': '#6B0F0F',
        'cardinal-light': '#B83A4B',
      },
    },
  },
  plugins: [],
}
