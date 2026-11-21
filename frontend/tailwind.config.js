/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Modern Indian Heritage × Contemporary Luxury Palette
        burgundy: {
          DEFAULT: '#633747',
          light: '#784357',
          dark: '#4D2A37',
        },
        ivory: {
          DEFAULT: '#F5F0E7',
          dark: '#EBE4D8',
          light: '#FAF7F2',
        },
        brass: {
          DEFAULT: '#B39562',
          light: '#C4AA7D',
          dark: '#987C4C',
          text: '#7A6237', // WCAG AA text-contrast adjusted
        },
        olive: {
          DEFAULT: '#465747',
          light: '#566A57',
          dark: '#364337',
        },
        walnut: {
          DEFAULT: '#49372E',
          light: '#5C453A',
          dark: '#372922',
        },
        pearl: '#FFFFFF',
        charcoal: {
          DEFAULT: '#292B29',
          light: '#3D403D',
          muted: '#636662',
        },
        softstone: {
          DEFAULT: '#E7E0D5',
          dark: '#D9D0C3',
          light: '#F0EAE1',
          border: '#D8DDD5',
        },
        // Backward-compatibility aliases so existing components remain fully functional
        forest: {
          DEFAULT: '#633747',
          light: '#784357',
          dark: '#4D2A37',
        },
        emerald: {
          DEFAULT: '#465747',
          light: '#566A57',
          dark: '#364337',
        },
        gold: {
          DEFAULT: '#B39562',
          light: '#C4AA7D',
          dark: '#987C4C',
        },
        softgrey: {
          DEFAULT: '#E7E0D5',
          border: '#D8DDD5',
        },
        purewhite: '#FFFFFF',
        // Semantic Accessible Colors (WCAG 2.2 AA Compliant)
        semantic: {
          success: '#465747',
          'success-bg': '#EDF3EE',
          'success-border': '#B8CEBA',
          warning: '#854E00',
          'warning-bg': '#FEF8EB',
          'warning-border': '#ECC57A',
          danger: '#9E2A2B',
          'danger-bg': '#FDF0F0',
          'danger-border': '#F0B2B2',
          info: '#1D4B66',
          'info-bg': '#EEF5F9',
          'info-border': '#ADCDE0',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Cinzel"', '"Playfair Display"', 'serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(73, 55, 46, 0.05), 0 1px 2px rgba(73, 55, 46, 0.03)',
        'card': '0 4px 20px -2px rgba(73, 55, 46, 0.06), 0 2px 6px -1px rgba(73, 55, 46, 0.04)',
        'elevated': '0 12px 32px -4px rgba(73, 55, 46, 0.12), 0 4px 12px -2px rgba(73, 55, 46, 0.06)',
        'modal': '0 25px 50px -12px rgba(73, 55, 46, 0.25)',
      },
      borderRadius: {
        'heritage': '10px',
        'heritage-lg': '16px',
        'heritage-xl': '24px',
        'arch': '9999px 9999px 0 0',
        'arch-card': '32px 32px 16px 16px',
      }
    },
  },
  plugins: [],
}
