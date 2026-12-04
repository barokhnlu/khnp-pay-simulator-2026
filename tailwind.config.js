/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        scenario: {
          100: '#0F172A', // 슬레이트 블랙 (정률 100%)
          70: '#0284C7',  // 스카이 블루 (정률 70%)
          50: '#D97706',  // 앰버 오렌지 (정률 50%)
          30: '#DC2626',  // 크림슨 레드 (정률 30%)
        }
      },
      fontFamily: {
        sans: [
          'Pretendard',
          '-apple-system',
          'BlinkMacSystemFont',
          'system-ui',
          'Roboto',
          'Helvetica Neue',
          'Segoe UI',
          'Apple SD Gothic Neo',
          'Noto Sans KR',
          'Malgun Gothic',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
}
