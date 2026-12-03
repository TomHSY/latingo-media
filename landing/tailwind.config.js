/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        /** Warm nightlife ink — logo salmon, not fire-engine red */
        background: '#171214',
        surface: '#241C1E',
        raised: '#2E2426',
        'punch-wash': '#22181C',
        hot: '#FC5F68',
        punch: '#FC5F68',
        peach: '#FDB28D',
        butter: '#FFF6AD',
        border: '#3D3234',
        coral: '#FC5F68',
        gold: '#FFF6AD',
        'primary-text': '#FFFFFF',
        'secondary-text': '#C4B4B6',
        muted: '#7A686C',
      },
      fontFamily: {
        sans: ['Questrial', 'system-ui', 'sans-serif'],
        display: ['Questrial', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #FC5F68 0%, #FDB28D 50%, #FFF6AD 100%)',
        'hero-scrim':
          'linear-gradient(180deg, rgba(23,18,20,0.55) 0%, rgba(23,18,20,0.78) 50%, rgba(23,18,20,0.94) 100%)',
        'photo-top-scrim':
          'linear-gradient(180deg, rgba(23,18,20,0.88) 0%, rgba(23,18,20,0.45) 45%, rgba(23,18,20,0.72) 100%)',
      },
    },
  },
  plugins: [],
}