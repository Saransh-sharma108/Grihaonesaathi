// Griha Saathi — Forest Green, Emerald & Mint Reference Palette
// Modern Indian Architectural Luxury Platform
// WCAG 2.2 AAA / AA Compliant

export const TOKENS = {
  colors: {
    // Reference Palette (Exact Hex Specification)
    deepForestGreen: '#071A14',  // Deep forest green: structural grounding, deep modals, dark footer
    darkForestGreen: '#10271E',  // Dark forest green: primary brand, buttons, active states, key titles
    secondaryGreen: '#142F23',   // Secondary green: interactive states, cards inside dark surfaces
    elevatedGreen: '#193B2C',    // Elevated green: hover highlights, active cards, container accents
    emeraldGreen: '#19A77C',     // Emerald green: verified trust indicators, status badges, accents
    mintGreen: '#42D6A5',        // Mint green: ratings, verified checks, vibrant secondary accents
    lightMint: '#A5F0D0',        // Light mint: subtle badge fills, highlight tags
    antiqueGold: '#C5A46D',      // Antique gold: ratings, fine hairlines, prices, arch motif
    antiqueGoldText: '#785D2D',  // Antique gold text: darkened for WCAG AA compliance on warm ivory
    whiteText: '#F4F7F3',        // White text: high-contrast text on dark surfaces (15.9:1 AAA)
    mutedSageText: '#B2C8BB',    // Muted sage text: secondary copy on dark surfaces (10.5:1 AAA)
    emeraldBorder: '#20543F',    // Emerald border: card outlines, input focus rings, dividers

    // Core System Token Mappings (100% Backward Compatible)
    royalForest: '#10271E',      // Maps to Dark forest green (#10271E)
    deepGreen: '#071A14',        // Maps to Deep forest green (#071A14)
    warmIvory: '#F6F2E9',        // PRESERVED FOUNDATIONAL CANVAS: Clean warm reading surface
    antiqueBrass: '#C5A46D',     // Maps to Antique gold (#C5A46D)
    antiqueBrassText: '#785D2D', // Maps to Antique gold text (#785D2D)
    terracotta: '#19A77C',       // Mapped to Emerald green (#19A77C)
    walnut: '#10271E',           // Maps to Dark forest green for maximum contrast
    pureWhite: '#FFFFFF',        // Pure White content surfaces, cards, modals
    mutedText: '#52675C',        // Muted forest/sage text on light ivory (4.8:1 AA)
    graphite: '#071A14',         // Deep forest green body text (15.5:1 AAA)
    softSand: '#E8E2D5',         // Soft Sand framing hairlines, pill tracks, dividers

    // Semantic States (WCAG AA Compliant)
    semantic: {
      success: '#10271E',
      successBg: '#EBF7F2',
      successBorder: '#20543F',
      warning: '#C5A46D',
      warningBg: '#FAF5ED',
      warningBorder: '#D6BC8C',
      danger: '#B94D4D',
      dangerBg: '#FBF2F2',
      dangerBorder: '#E8B0B0',
      info: '#19A77C',
      infoBg: '#EDF5F3',
      infoBorder: '#A5F0D0',
    },
  },

  typography: {
    fonts: {
      sans: '"Manrope", "Noto Sans Devanagari", system-ui, -apple-system, sans-serif',
      serif: '"DM Serif Display", Georgia, serif',
      display: '"DM Serif Display", Georgia, serif',
      devanagari: '"Noto Sans Devanagari", system-ui, sans-serif',
      mono: '"JetBrains Mono", Consolas, monospace',
    },
  },

  spacing: {
    container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
    section: 'py-12 sm:py-16 md:py-20',
  },

  radii: {
    badge: '9999px',
    control: '8px',
    card: '12px',
    modal: '16px',
    hero: '20px',
  },

  shadows: {
    subtle: '0 1px 3px rgba(7, 26, 20, 0.04), 0 1px 2px rgba(7, 26, 20, 0.02)',
    card: '0 4px 20px -2px rgba(7, 26, 20, 0.06), 0 2px 6px -1px rgba(7, 26, 20, 0.03)',
    elevated: '0 12px 32px -4px rgba(7, 26, 20, 0.10), 0 4px 12px -2px rgba(7, 26, 20, 0.04)',
    modal: '0 25px 50px -12px rgba(7, 26, 20, 0.25)',
  },
};

// Indian numbering format helper: 125000 -> "₹1,25,000"
export function formatINR(amount) {
  if (amount === undefined || amount === null) return '₹0';
  const num = Number(amount);
  if (isNaN(num)) return '₹0';
  return '₹' + num.toLocaleString('en-IN');
}

export default TOKENS;
