/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#020617',
        glass: '#1E293B',
        primary: '#10B981',
        secondary: '#6366F1',
        accent: '#F43F5E',
        'slate-50': '#F8FAFC',
        'slate-400': '#94A3B8',
      },
      backdropBlur: {
        'xs': '2px',
      },
    },
  },
  plugins: [],
}
