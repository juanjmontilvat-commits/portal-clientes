/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#2B211C',
        paper: '#FBF4EC',
        surface: '#FFFFFF',
        line: '#EAE0D2',
        muted: '#8C7C6D',
        secondary: '#5A4C40',
        accent: 'var(--client-accent, #C1553D)',
        'accent-soft': 'var(--client-accent-soft, #FBE7DF)',
        gold: '#C99A3C',
        'gold-soft': '#FBF0DA',
        warn: '#B9770E',
        'warn-soft': '#FBEEDA',
        danger: '#B23B3B',
        'danger-soft': '#FBEAEA',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'serif'],
      },
      borderRadius: {
        card: '18px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(43,33,28,0.04), 0 4px 16px rgba(43,33,28,0.06)',
      },
    },
  },
  plugins: [],
}
