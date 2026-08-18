/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#06090F',
        surface: '#0C121E',
        elevated: '#131B2A',
        text: '#E8EEF7',
        muted: '#6B7591',
        dim: '#4A5366',
        accent: '#3B82F6',
        'accent-light': '#60A5FA',
        silver: '#C0C8D4',
        border: 'rgba(255, 255, 255, 0.06)',
        destructive: '#E05050',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
