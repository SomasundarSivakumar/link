/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    screens: {
      'ssm': '350px',
      'sm': '640px',
      'md': '768px',
      'llg': '920px',
      'lg': '1024px',
      'xl': '1200px',
    },
    extend: {
      colors: {
        whitee: '#ffffffcc',
        bannerbg: '#BEBEBE',
      },
      boxShadow: {
        '3xl': '0px 2px 4px 0px rgba(10, 11, 13, 0.08)',
        '4xl': '0px 4px 8px rgba(0, 0, 0, 0.2)',
      },
      fontFamily: {
        'bebas': ['Bebas Neue', 'sans-serif'],
        'poppins': ['Poppins', 'sans-serif'],
        'inter': ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
