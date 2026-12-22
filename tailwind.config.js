/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        lime: {
          electric: '#B7FF72',
        },
        forest: {
          deep: '#18251D',
        },
        sage: {
          concrete: '#737B70',
        },
        bone: {
          warm: '#F1F2E9',
        },
        charcoal: {
          dark: '#111512',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Arial Black"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Courier New"', 'monospace'],
      },
    },
  },
  plugins: [],
};
