/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#08080A',
        surface: 'rgba(18, 18, 22, 0.45)',
        text: '#F0EDE5',
        muted: '#6B6862',
        dim: '#3F3D3A',
        accent: '#C26B4E',
        border: 'rgba(255, 255, 255, 0.06)',
        destructive: '#E05050',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
