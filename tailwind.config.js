/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // 한글 손글씨 웹폰트 (제목 및 본문용)
        sketch: ['"Gaegu"', '"Gamja Flower"', 'cursive', 'sans-serif'],
        hand: ['"Gamja Flower"', '"Gaegu"', 'cursive', 'sans-serif'],
      },
      colors: {
        ink: '#1e1e1e',
        highlighter: '#FFE55C',
        paper: '#ffffff',
      },
    },
  },
  plugins: [],
};
