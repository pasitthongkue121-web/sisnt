/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#163B70',
          navy: '#102746',
          secondary: '#285EA8',
          lightBlue: '#EAF2FC',
          yellow: '#F5C542',
          yellowHover: '#E4B42F',
          bg: '#F5F7FB',
          surface: '#FFFFFF',
          textMain: '#1E293B',
          textMuted: '#64748B',
          border: '#DCE3ED',
          success: '#16845B',
          warning: '#B7791F',
          danger: '#C53B42',
          info: '#2563A6',
        }
      },
      fontFamily: {
        sans: ['Noto Sans Thai', 'Sarabun', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
