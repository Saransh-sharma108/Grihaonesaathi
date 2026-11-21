/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#173D32',
          light: '#1F4F41',
          dark: '#0F2922',
        },
        emerald: {
          DEFAULT: '#245C49',
          light: '#2D725B',
          dark: '#1B4738',
        },
        ivory: {
          DEFAULT: '#F8F6F0',
          dark: '#EFECE2',
        },
        gold: {
          DEFAULT: '#C6A66B',
          light: '#D4B985',
          dark: '#A6874E',
        },
        charcoal: {
          DEFAULT: '#252A27',
          light: '#3C433F',
          muted: '#626C66',
        },
        softgrey: {
          DEFAULT: '#EAECE8',
          border: '#D8DDD5',
        },
        purewhite: '#FFFFFF',
        // Semantic Accessible Colors (WCAG AA Compliant)
        semantic: {
          success: '#1B6A3E',
          'success-bg': '#E9F5EE',
          warning: '#945800',
          'warning-bg': '#FFF8ED',
          danger: '#A82828',
          'danger-bg': '#FDF0F0',
          info: '#1A5A82',
          'info-bg': '#EAF3F9',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Cinzel"', 'serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(23, 61, 50, 0.05), 0 1px 2px rgba(23, 61, 50, 0.03)',
        'card': '0 4px 20px -2px rgba(23, 61, 50, 0.06), 0 2px 6px -1px rgba(23, 61, 50, 0.04)',
        'elevated': '0 12px 32px -4px rgba(23, 61, 50, 0.12), 0 4px 12px -2px rgba(23, 61, 50, 0.06)',
        'modal': '0 25px 50px -12px rgba(15, 41, 34, 0.25)',
      },
      borderRadius: {
        'heritage': '10px',
        'heritage-lg': '16px',
        'heritage-xl': '24px',
      }
    },
  },
  plugins: [],
}

