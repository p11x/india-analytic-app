const colors = require('tailwindcss/colors')
module.exports = {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './src/**/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Design System Tokens — Enterprise Dark Theme
        'bg-primary':   '#0a0e1a',
        'bg-secondary': '#0f1629',
        'bg-tertiary':  '#141d35',
        'bg-elevated':  '#1a2544',
        'accent-cyan':   '#00d4ff',
        'accent-purple': '#7c3aed',
        'accent-green':  '#10b981',
        'accent-red':    '#ef4444',
        'accent-amber':  '#f59e0b',
        'text-primary':  '#f1f5f9',
        'text-secondary':'#94a3b8',
        'text-muted':    '#475569',
        'border':        '#1e2d4a',
        'border-glow':   'rgba(0,212,255,0.15)',
        // Legacy compatibility  
        'bg-base':       '#0a0e1a',
        'bg-card':       '#0f1629',
        'bg-card-hover': '#141d35',
        'border-subtle': '#1e2d4a',
        'border-accent': '#7c3aed',
        'accent-purple-old': '#a855f7',
        'accent-cyan-old':   '#06b6d4',
        'sidebar-bg':    '#0a0e1a',
        'nav-panel-bg':  '#0a0e1a',
      },
      fontFamily: {
        'inter': ['Inter', 'system-ui', 'sans-serif'],
        'jetbrains': ['JetBrains Mono', 'monospace']
      }
    },
  },
  plugins: []
}