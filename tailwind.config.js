/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        kiwi: {
          DEFAULT: '#8E466D',
          light: '#A55A7F',
        },
      },
    },
  },
  plugins: [],
};
