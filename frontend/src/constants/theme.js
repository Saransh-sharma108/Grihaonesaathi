/**
 * Griha Saathi Design System Tokens
 * Modern Indian Heritage × Contemporary Luxury × Advanced Technology
 */
export const TOKENS = {
  colors: {
    // Primary Brand
    brand: '#633747', // Royal Burgundy
    brandHover: '#4D2A37',
    secondary: '#465747', // Forest Olive
    detail: '#B39562', // Antique Brass (decorative)
    detailText: '#7A6237', // Antique Brass darkened for WCAG AA text compliance
    bg: '#F5F0E7', // Ivory Silk
    surface: '#FFFFFF', // Pearl White
    surfaceAlt: '#E7E0D5', // Soft Stone
    text: '#292B29', // Charcoal
    textStrong: '#49372E', // Walnut
    textMuted: '#636662',

    // Full Palette Reference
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
      text: '#7A6237',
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

    // Semantic Colors (WCAG 2.2 AA compliant)
    semantic: {
      success: '#465747',
      successBg: '#EDF3EE',
      successBorder: '#B8CEBA',
      warning: '#854E00',
      warningBg: '#FEF8EB',
      warningBorder: '#ECC57A',
      danger: '#9E2A2B',
      dangerBg: '#FDF0F0',
      dangerBorder: '#F0B2B2',
      info: '#1D4B66',
      infoBg: '#EEF5F9',
      infoBorder: '#ADCDE0',
    },
  },
  typography: {
    fontSans: '"Plus Jakarta Sans", system-ui, sans-serif',
    fontSerif: '"Playfair Display", Georgia, serif',
    fontDisplay: '"Cinzel", "Playfair Display", serif',
  },
  radii: {
    arch: '9999px 9999px 0 0',
    archCard: '32px 32px 16px 16px',
    heritage: '10px',
    heritageLg: '16px',
    heritageXl: '24px',
  },
  shadows: {
    subtle: '0 1px 3px rgba(73, 55, 46, 0.05), 0 1px 2px rgba(73, 55, 46, 0.03)',
    card: '0 4px 20px -2px rgba(73, 55, 46, 0.06), 0 2px 6px -1px rgba(73, 55, 46, 0.04)',
    elevated: '0 12px 32px -4px rgba(73, 55, 46, 0.12), 0 4px 12px -2px rgba(73, 55, 46, 0.06)',
    modal: '0 25px 50px -12px rgba(73, 55, 46, 0.25)',
  }
};

/**
 * Format Indian Rupee currency with standard Indian grouping (e.g. ₹1,25,000)
 */
export function formatINR(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export default TOKENS;
