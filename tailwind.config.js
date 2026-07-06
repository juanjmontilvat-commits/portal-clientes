/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14161A',
        paper: '#FAFAF8',
        surface: '#FFFFFF',
        line: '#E6E5E0',
        muted: '#8A8A82',
        // Acento del cliente activo — se sobreescribe en runtime vía CSS variable
        accent: 'var(--client-accent, #1D9E75)',
        'accent-soft': 'var(--client-accent-soft, #E1F5EE)',
        warn: '#BA7517',
        'warn-soft': '#FAEEDA',
        danger: '#A32D2D',
        'danger-soft': '#FCEBEB',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'serif'],
      },
      borderRadius: {
        card: '14px',
      },
    },
  },
  plugins: [],
}
