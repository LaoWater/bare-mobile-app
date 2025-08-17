/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef2f2',
          100: '#fde6e6',
          200: '#fbd1d1',
          300: '#f7abab',
          400: '#f07b7b',
          500: '#e74c3c',
          600: '#d73527',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
        secondary: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        },
        bare: {
          pink: '#FF6B9D',
          blue: '#4ECDC4',
          purple: '#845EC2',
          gradient: {
            from: '#FF6B9D',
            to: '#4ECDC4',
          }
        }
      },
    },
  },
  plugins: [],
}