/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        rescue: {
          lightBg: '#EAF8F7',
          lightSurface: '#FFFFFF',
          lightPrimary: '#35B7AA',
          lightSecondary: '#BDECE6',
          lightText: '#202832',
          lightSubtext: '#75818D',
          lightBorder: '#E5ECEF',
          darkBg: '#111827',
          darkSurface: '#1F2937',
          darkSecondarySurface: '#273548',
          darkPrimary: '#42C8B7',
          darkText: '#F9FAFB',
          darkSubtext: '#AAB6C5',
        },
      },
      boxShadow: {
        soft: '0 8px 30px rgba(32, 40, 50, 0.06)',
        darkSoft: '0 10px 30px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
};
