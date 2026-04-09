/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // src 폴더 안의 모든 리액트 파일들을 감시합니다.
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}