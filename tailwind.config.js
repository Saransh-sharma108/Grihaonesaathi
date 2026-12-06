/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./frontend/index.html",
    "./frontend/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Flat tokens for seamless utility and @apply matching
        'forest-deep': '#071A14',      // Deep forest green
        'forest-dark': '#10271E',      // Dark forest green
        'forest-secondary': '#142F23', // Secondary green
        'forest-elevated': '#193B2C',  // Elevated green
        'forest-light': '#142F23',
        'emerald-accent': '#19A77C',   // Emerald green
        'emerald-border': '#20543F',   // Emerald border
        'mint-accent': '#42D6A5',      // Mint green
        'mint-light': '#A5F0D0',       // Light mint
        'gold-antique': '#C5A46D',     // Antique gold
        'brass-light': '#D6BC8C',
        'brass-dark': '#A0804C',
        'brass-text': '#785D2D',       // Darkened gold for WCAG AA compliance
        'white-text': '#F4F7F3',       // White text on dark surfaces
        'sage-text': '#B2C8BB',        // Muted sage text
        'terracotta-light': '#19A77C',
        'terracotta-dark': '#142F23',
        'walnut-light': '#142F23',
        'walnut-dark': '#071A14',
        'sand-light': '#F1EDE4',
        'sand-dark': '#DCD4C4',
        'sand-border': '#E8E2D5',
        'ivory-light': '#FAF8F3',
        'ivory-dark': '#E8E2D5',
        'graphite-light': '#142F23',
        'graphite-muted': '#52675C',
        'muted-light': '#B2C8BB',
        'muted-dark': '#071A14',

        // Reference Palette Core Groups
        forest: {
          DEFAULT: '#10271E', // Dark forest green (Primary Brand)
          deep: '#071A14',    // Deep forest green (Structural Depth)
          secondary: '#142F23', // Secondary green
          elevated: '#193B2C',  // Elevated green
          light: '#142F23',
          surface: '#E6EFEA',
        },
        deepGreen: '#071A14', // Deep forest green
        emerald: {
          DEFAULT: '#19A77C', // Emerald green
          deep: '#142F23',
          elevated: '#193B2C',
          border: '#20543F',  // Emerald border
          mint: '#42D6A5',    // Mint green
          light: '#A5F0D0',   // Light mint
          surface: '#EBF7F2',
        },
        mint: {
          DEFAULT: '#42D6A5', // Mint green
          light: '#A5F0D0',   // Light mint
          dark: '#19A77C',    // Emerald green
        },
        sage: {
          DEFAULT: '#B2C8BB', // Muted sage text
          dark: '#465B50',    // Sage text on light canvas
          light: '#DCE7E0',
        },
        ivory: {
          DEFAULT: '#F6F2E9', // Warm Ivory (Preserved Foundational Canvas)
          light: '#FAF8F3',
          dark: '#E8E2D5',
        },
        brass: {
          DEFAULT: '#C5A46D', // Antique gold (Reference Accent)
          light: '#D6BC8C',
          dark: '#A0804C',
          text: '#785D2D',    // WCAG AA text-compliant
        },
        gold: {
          DEFAULT: '#C5A46D', // Antique gold
          light: '#D6BC8C',
          dark: '#A0804C',
          text: '#785D2D',
        },
        terracotta: {
          DEFAULT: '#19A77C', // Mapped to Emerald green
          light: '#42D6A5',
          dark: '#142F23',
        },
        walnut: {
          DEFAULT: '#10271E', // Dark forest green (Headings & Maximum Contrast)
          light: '#142F23',
          dark: '#071A14',
        },
        sand: {
          DEFAULT: '#E8E2D5', // Soft Sand (Framing Hairlines & Dividers)
          light: '#F1EDE4',
          dark: '#20543F',    // Emerald border alias
          border: '#E8E2D5',
        },
        graphite: {
          DEFAULT: '#071A14', // Deep forest green (Primary Body Text, 15.5:1 AAA)
          light: '#142F23',
          muted: '#52675C',
        },
        muted: {
          DEFAULT: '#52675C', // Muted sage/forest text on light canvas (4.8:1 AA)
          light: '#B2C8BB',   // Muted sage text on dark surfaces
          dark: '#071A14',
        },
        grey: {
          DEFAULT: '#52675C',
          light: '#B2C8BB',
          dark: '#071A14',
        },
        pearl: '#FFFFFF',

        // Backward compatibility mappings
        burgundy: {
          DEFAULT: '#10271E',
          light: '#142F23',
          dark: '#071A14',
        },
        olive: {
          DEFAULT: '#19A77C',
          light: '#42D6A5',
          dark: '#10271E',
        },
        softstone: {
          DEFAULT: '#E8E2D5',
          light: '#F1EDE4',
          dark: '#20543F',
          border: '#E8E2D5',
        },
        charcoal: {
          DEFAULT: '#071A14',
          light: '#142F23',
          muted: '#52675C',
        },
        sandstone: {
          DEFAULT: '#E8E2D5',
          light: '#F1EDE4',
          dark: '#20543F',
        },
        champagne: {
          DEFAULT: '#C5A46D',
          light: '#D6BC8C',
          dark: '#A0804C',
        },

        // Semantic Accessible Colors
        semantic: {
          success: '#10271E',
          'success-bg': '#EBF7F2',
          'success-border': '#20543F',
          warning: '#C5A46D',
          'warning-bg': '#FAF5ED',
          'warning-border': '#D6BC8C',
          danger: '#B94D4D',
          'danger-bg': '#FBF2F2',
          'danger-border': '#E8B0B0',
          info: '#19A77C',
          'info-bg': '#EDF5F3',
          'info-border': '#A5F0D0',
        }
      },
      fontFamily: {
        sans: ['"Manrope"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        display: ['"DM Serif Display"', 'Georgia', 'serif'],
        devanagari: ['"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(7, 26, 20, 0.04), 0 1px 2px rgba(7, 26, 20, 0.02)',
        'card': '0 4px 20px -2px rgba(7, 26, 20, 0.06), 0 2px 6px -1px rgba(7, 26, 20, 0.03)',
        'elevated': '0 12px 32px -4px rgba(7, 26, 20, 0.10), 0 4px 12px -2px rgba(7, 26, 20, 0.04)',
        'modal': '0 25px 50px -12px rgba(7, 26, 20, 0.25)',
      },
      borderRadius: {
        'heritage': '8px',
        'heritage-lg': '12px',
        'heritage-xl': '16px',
        'arch': '9999px 9999px 0 0',
        'arch-card': '20px 20px 10px 10px',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.25s ease-out forwards',
      },
    },
  },
  plugins: [],
}
