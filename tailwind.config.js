// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        coinly: {
          yellow: '#FACC15',
          dark: '#0F172A',
        }
      },
    },
  },
  plugins: [],
}