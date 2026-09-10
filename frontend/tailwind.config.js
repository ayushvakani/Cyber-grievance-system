/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // === Void Canvas & Surface Tiers ===
        'void':         '#0B0F17',
        'surface-1':    '#111827',
        'surface-2':    '#1E293B',
        'surface-overlay': '#334155',

        // === Borders ===
        'border-inactive':   '#1E293B',
        'border-structural': '#334155',

        // === Threat Severity Matrix ===
        'threat-critical': '#EF4444',
        'threat-high':     '#F59E0B',
        'threat-info':     '#06B6D4',
        'threat-resolved': '#10B981',

        // === Primary Accent (Cyan) ===
        'primary':       '#06B6D4',
        'primary-light': '#4CD7F6',

        // === Secondary (Blue) ===
        'secondary':     '#3B82F6',
        'secondary-container': '#0566D9',

        // === Tertiary (Green) ===
        'tertiary':      '#10B981',

        // === Typography Neutrals ===
        'text-high':  '#F8FAFC',
        'text-muted': '#94A3B8',
        'text-ghost': '#64748B',

        // === Legacy (kept for backward compat during migration) ===
        'gov-primary': '#b7202e',
        'gov-header':  '#c8303f',
        'gov-bg':      '#0B0F17',   // remapped to void
        'gov-success': '#10B981',
        'gov-blue':    '#3B82F6',
        'gov-alert':   '#EF4444',
        'gov-teal':    '#06B6D4',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'sm':  '0.125rem',
        DEFAULT: '0.25rem',
        'md':  '0.375rem',
        'lg':  '0.5rem',
        'xl':  '0.75rem',
      },
      boxShadow: {
        'glow-cyan': '0 0 12px rgba(6, 182, 212, 0.25)',
        'glow-red':  '0 0 16px rgba(239, 68, 68, 0.3)',
        'gov-hover': '0 0 10px rgba(6, 182, 212, 0.5)',
      },
      spacing: {
        'xs': '0.25rem',
        'sm-space': '0.5rem',
        'md-space': '0.75rem',
        'lg-space': '1rem',
        'xl-space': '1.5rem',
      },
    },
  },
  plugins: [],
}
