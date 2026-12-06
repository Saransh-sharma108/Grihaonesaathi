import React from 'react';

/**
 * ModernResidenceMotif
 * Interpretation: Clean contemporary residential massing with balconies, screens and terraces in line or flat form.
 * Variants:
 *  - 'villa': Cantilevered contemporary villa with horizontal terrace slabs, vertical brise-soleil screens, and glass balustrades.
 *  - 'stepped': Stepped multi-level residential elevation with cascading terraces and pergola shading.
 *  - 'bay': Modern urban haveli elevation featuring protruding glass bay window with perforated sandstone side louvers.
 */
export const ModernResidenceMotif = ({
  variant = 'villa',
  className = '',
  strokeColor = 'var(--color-text, #292B29)',
  fillColor = 'var(--art-sandstone, #D9C7A8)',
  accentColor = 'var(--art-terracotta, #B26A50)',
  opacity = 0.8,
  style = {},
}) => {
  if (variant === 'stepped') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        {/* Stepped Multi-Level Modern Elevation */}
        {/* Ground Floor Mass */}
        <rect x="60" y="240" width="480" height="120" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" fill={fillColor} fillOpacity="0.1" />

        {/* Level 1 Setback Mass */}
        <rect x="140" y="150" width="340" height="90" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" fill={fillColor} fillOpacity="0.18" />

        {/* Level 2 Penthouse / Rooftop Pavilion */}
        <rect x="220" y="70" width="180" height="80" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" fill={fillColor} fillOpacity="0.25" />

        {/* Rooftop Pergola Shading Beams */}
        <line x1="200" y1="60" x2="420" y2="60" stroke={accentColor} strokeWidth="2" strokeOpacity="0.6" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={`pergola-${i}`} x1={220 + i * 28} y1="60" x2={230 + i * 28} y2="70" stroke={accentColor} strokeWidth="1" strokeOpacity="0.5" />
        ))}

        {/* Terraced Garden Balustrades */}
        <line x1="60" y1="230" x2="140" y2="230" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.4" />
        <line x1="480" y1="230" x2="540" y2="230" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.4" />
        <line x1="140" y1="140" x2="220" y2="140" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.4" />
        <line x1="400" y1="140" x2="480" y2="140" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.4" />

        {/* Floor-to-Ceiling Glazed Openings */}
        <rect x="90" y="260" width="80" height="80" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" fill="none" />
        <rect x="250" y="90" width="60" height="50" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.35" fill="none" />
        <rect x="330" y="90" width="50" height="50" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.35" fill="none" />

        {/* Grounding Base Line */}
        <line x1="40" y1="360" x2="560" y2="360" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.5" />
      </svg>
    );
  }

  if (variant === 'bay') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        {/* Modern Urban Haveli Bay (Contemporary Jharokha) */}
        {/* Main Solid Facade Plane */}
        <rect x="80" y="40" width="440" height="320" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" fill="none" />

        {/* Cantilevered Glass & Stone Bay Window (Jharokha Form) */}
        <polygon points="180,90 420,90 400,120 200,120" fill={accentColor} fillOpacity="0.3" stroke={accentColor} strokeWidth="1" strokeOpacity="0.6" />
        {/* Bay Box */}
        <rect x="200" y="120" width="200" height="170" stroke={strokeColor} strokeWidth="1.4" strokeOpacity="0.5" fill={fillColor} fillOpacity="0.15" />
        {/* Glass Mullions */}
        <line x1="265" y1="120" x2="265" y2="290" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
        <line x1="335" y1="120" x2="335" y2="290" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
        {/* Transom Bar */}
        <line x1="200" y1="170" x2="400" y2="170" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />

        {/* Vertical Perforated Sandstone Side Louvers */}
        {[0, 1, 2, 3].map((i) => (
          <React.Fragment key={`louver-${i}`}>
            <line x1={120 + i * 15} y1="100" x2={120 + i * 15} y2="300" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.35" />
            <line x1={435 + i * 15} y1="100" x2={435 + i * 15} y2="300" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.35" />
          </React.Fragment>
        ))}

        {/* Stepped Support Brackets under Bay */}
        <polygon points="200,290 230,290 200,330" fill={fillColor} fillOpacity="0.4" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.4" />
        <polygon points="400,290 370,290 400,330" fill={fillColor} fillOpacity="0.4" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.4" />
      </svg>
    );
  }

  // Default: 'villa' (Cantilevered contemporary villa with brise-soleil)
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full ${className}`}
      style={{ opacity, ...style }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="slab-fill" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={fillColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Ground Plinth Slab */}
      <rect x="50" y="340" width="500" height="24" fill="url(#slab-fill)" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" />

      {/* First Floor Cantilevered Terrace Slab */}
      <rect x="70" y="210" width="460" height="16" fill="url(#slab-fill)" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" />

      {/* Rooftop Cantilevered Canopy Slab */}
      <rect x="110" y="80" width="400" height="16" fill={accentColor} fillOpacity="0.18" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.5" />

      {/* Structural Slender Steel / Concrete Columns */}
      <line x1="130" y1="96" x2="130" y2="340" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.45" />
      <line x1="320" y1="96" x2="320" y2="340" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.45" />
      <line x1="470" y1="96" x2="470" y2="340" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.45" />

      {/* Ground Floor Glass Wall */}
      <rect x="130" y="226" width="190" height="114" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" fill="none" />
      <line x1="225" y1="226" x2="225" y2="340" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />

      {/* Upper Floor Brise-Soleil Vertical Timber/Sandstone Screen */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <line
          key={`screen-fin-${i}`}
          x1={330 + i * 16}
          y1="96"
          x2={330 + i * 16}
          y2="210"
          stroke={accentColor}
          strokeWidth="1.2"
          strokeOpacity="0.5"
        />
      ))}

      {/* Balcony Glass Railing on First Floor */}
      <line x1="70" y1="185" x2="320" y2="185" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.4" />
      <line x1="70" y1="185" x2="70" y2="210" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.4" />
      <line x1="320" y1="185" x2="320" y2="210" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.4" />
    </svg>
  );
};

export default ModernResidenceMotif;

