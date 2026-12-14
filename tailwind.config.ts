/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
    './composables/**/*.{js,ts}',
    './utils/**/*.{js,ts}'
  ],
  darkMode: 'class',
  theme: {
    extend: {
      screens: {
        xs: '420px'
      },
      colors: {
        cyber: {
          bg: 'rgb(var(--cy-bg-rgb) / <alpha-value>)',
          surface: 'rgb(var(--cy-surface-rgb) / <alpha-value>)',
          panel: 'rgb(var(--cy-panel-rgb) / <alpha-value>)',
          'panel-2': 'rgb(var(--cy-panel-2-rgb) / <alpha-value>)',
          line: 'rgb(var(--cy-line-rgb) / <alpha-value>)',
          'line-strong': 'rgb(var(--cy-line-strong-rgb) / <alpha-value>)',
          primary: 'rgb(var(--cy-primary-rgb) / <alpha-value>)',
          'on-primary': 'rgb(var(--cy-on-primary-rgb) / <alpha-value>)',
          cyan: 'rgb(var(--cy-cyan-rgb) / <alpha-value>)',
          ice: 'rgb(var(--cy-ice-rgb) / <alpha-value>)',
          ink: 'rgb(var(--cy-ink-rgb) / <alpha-value>)',
          muted: 'rgb(var(--cy-muted-rgb) / <alpha-value>)',
          dim: 'rgb(var(--cy-dim-rgb) / <alpha-value>)',
          success: 'rgb(var(--cy-success-rgb) / <alpha-value>)',
          warning: 'rgb(var(--cy-warning-rgb) / <alpha-value>)',
          danger: 'rgb(var(--cy-danger-rgb) / <alpha-value>)'
        }
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"Cascadia Code"', 'Consolas', 'monospace']
      },
      borderRadius: {
        card: '1rem'
      },
      boxShadow: {
        panel: 'var(--cyber-shadow)',
        glow: 'var(--cyber-glow)',
        'glow-blue': 'var(--cyber-glow-blue)'
      },
      backgroundImage: {
        'cyber-grid':
          'linear-gradient(var(--app-bg-grid-color) 1px, transparent 1px), linear-gradient(90deg, var(--app-bg-grid-color) 1px, transparent 1px)',
        'cyber-sheen':
          'linear-gradient(135deg, rgba(226, 219, 201, 0.14), rgba(65, 45, 21, 0.08) 45%, transparent 80%)'
      },
      backgroundSize: {
        grid: '64px 64px'
      }
    }
  },
  plugins: []
}
