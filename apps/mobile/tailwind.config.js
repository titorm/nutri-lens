/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#6C63FF',
          accent: '#00E5A0',
          dark: '#0A0A0F',
          surface: '#12121A',
        },
      },
    },
  },
  plugins: [],
};
