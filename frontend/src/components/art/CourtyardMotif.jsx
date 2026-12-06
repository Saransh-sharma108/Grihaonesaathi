import React from 'react';

/**
 * CourtyardMotif
 * Interpretation: A square or rectangular void framed by layered colonnade lines, seen in simple perspective.
 * Variants:
 *  - 'colonnade': Deep single-point perspective colonnade corridor with receding ceiling beams and sunlit opening.
 *  - 'atrium': Central open-sky rectangular courtyard void with perimeter arcade galleries.
 *  - 'chowk': Traditional inner residential chowk with stepped perimeter paving and central skylight framing.
 */
export const CourtyardMotif = ({
  variant = 'colonnade',
  className = '',
  strokeColor = 'var(--color-text, #292B29)',
  fillColor = 'var(--art-sandstone, #D9C7A8)',
  accentColor = 'var(--art-terracotta, #B26A50)',
  opacity = 1,
  style = {},
}) => {
  if (variant === 'atrium') {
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
          <linearGradient id="atrium-sky" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--art-sandstone, #D9C7A8)" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="atrium-shadow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.12" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Outer Arcade Gallery Enclosure */}
        <rect x="40" y="30" width="520" height="340" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.3" fill="none" />
        <rect x="60" y="50" width="480" height="300" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" fill="none" />

        {/* Central Courtyard Void */}
        <rect x="150" y="110" width="300" height="180" fill="url(#atrium-sky)" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.5" />
        <rect x="150" y="110" width="300" height="40" fill="url(#atrium-shadow)" />

        {/* Colonnade Pillars & Arches - Top Tier */}
        {[-2, -1, 0, 1, 2].map((i) => {
          const cx = 300 + i * 50;
          return (
            <g key={`top-arc-${i}`}>
              <path
                d={`M ${cx - 20} 110 Q ${cx} 85 ${cx + 20} 110`}
                stroke={strokeColor}
                strokeWidth="1"
                strokeOpacity="0.45"
                fill="none"
              />
              <line x1={cx - 20} y1="70" x2={cx - 20} y2="110" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
              <line x1={cx + 20} y1="70" x2={cx + 20} y2="110" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
            </g>
          );
        })}

        {/* Left & Right Flanking Colonnade Arcade */}
        {[0, 1, 2].map((row) => (
          <React.Fragment key={`flank-${row}`}>
            {/* Left */}
            <line x1="60" y1={130 + row * 60} x2="150" y2={130 + row * 60} stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />
            <circle cx="105" cy={130 + row * 60} r="2" fill={strokeColor} fillOpacity="0.4" />
            {/* Right */}
            <line x1="450" y1={130 + row * 60} x2="540" y2={130 + row * 60} stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />
            <circle cx="495" cy={130 + row * 60} r="2" fill={strokeColor} fillOpacity="0.4" />
          </React.Fragment>
        ))}

        {/* Stepped Perimeter Paving into Central Basin */}
        <rect x="175" y="130" width="250" height="140" stroke={strokeColor} strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.3" fill="none" />
        <rect x="200" y="150" width="200" height="100" stroke={accentColor} strokeWidth="1" strokeOpacity="0.4" fill="none" />
        {/* Subtle Water/Light Reflection in Courtyard Center */}
        <ellipse cx="300" cy="200" rx="60" ry="25" fill={fillColor} fillOpacity="0.25" />
      </svg>
    );
  }

  if (variant === 'chowk') {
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
          <linearGradient id="chowk-wash" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--art-sandstone, #D9C7A8)" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Isometric Stepped Inner Chowk */}
        {/* Outer Perimeter Wall */}
        <polygon points="300,40 550,170 300,360 50,170" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.35" fill="none" />
        {/* Step 1 */}
        <polygon points="300,80 500,175 300,320 100,175" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" fill="url(#chowk-wash)" />
        {/* Step 2 */}
        <polygon points="300,115 450,180 300,285 150,180" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.35" fill="none" />
        {/* Step 3 - Sunken Chowk Floor */}
        <polygon points="300,150 400,185 300,250 200,185" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.5" fill={fillColor} fillOpacity="0.2" />

        {/* Corner Pilaster Markers */}
        <circle cx="300" cy="40" r="3" fill={accentColor} fillOpacity="0.6" />
        <circle cx="550" cy="170" r="3" fill={accentColor} fillOpacity="0.6" />
        <circle cx="300" cy="360" r="3" fill={accentColor} fillOpacity="0.6" />
        <circle cx="50" cy="170" r="3" fill={accentColor} fillOpacity="0.6" />

        {/* Diagonal Ray Guidelines */}
        <line x1="50" y1="170" x2="200" y2="185" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />
        <line x1="550" y1="170" x2="400" y2="185" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />
        <line x1="300" y1="40" x2="300" y2="150" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />
        <line x1="300" y1="360" x2="300" y2="250" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />
      </svg>
    );
  }

  // Default: 'colonnade'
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
        <linearGradient id="col-sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.9" />
          <stop offset="100%" stopColor="var(--art-sandstone, #D9C7A8)" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="col-shadow" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.1" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Receding Perspective Colonnade Frame */}
      {/* Outer Opening */}
      <rect x="20" y="20" width="560" height="360" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.25" fill="none" />
      
      {/* Perspective Projection Lines */}
      <line x1="20" y1="20" x2="230" y2="140" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.2" />
      <line x1="580" y1="20" x2="370" y2="140" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.2" />
      <line x1="20" y1="380" x2="230" y2="280" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.2" />
      <line x1="580" y1="380" x2="370" y2="280" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.2" />

      {/* Midground Frame */}
      <rect x="140" y="90" width="320" height="230" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.3" fill="none" />

      {/* Inner Sunlit Courtyard Opening */}
      <rect x="230" y="140" width="140" height="140" fill="url(#col-sky)" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.45" />

      {/* Colonnade Pillars Left */}
      <line x1="70" y1="52" x2="70" y2="348" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.3" />
      <line x1="140" y1="90" x2="140" y2="320" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" />
      <line x1="190" y1="117" x2="190" y2="297" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />

      {/* Colonnade Pillars Right */}
      <line x1="530" y1="52" x2="530" y2="348" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.3" />
      <line x1="460" y1="90" x2="460" y2="320" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" />
      <line x1="410" y1="117" x2="410" y2="297" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />

      {/* Horizontal Transom Beam in Vanishing Courtyard */}
      <line x1="230" y1="175" x2="370" y2="175" stroke={accentColor} strokeWidth="1" strokeOpacity="0.5" />
      <path d="M 230 175 Q 300 145 370 175" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.6" fill="none" />

      {/* Floor Tile Perspective Hairlines */}
      <line x1="260" y1="280" x2="100" y2="380" stroke={strokeColor} strokeWidth="0.7" strokeOpacity="0.15" />
      <line x1="300" y1="280" x2="300" y2="380" stroke={strokeColor} strokeWidth="0.7" strokeOpacity="0.15" />
      <line x1="340" y1="280" x2="500" y2="380" stroke={strokeColor} strokeWidth="0.7" strokeOpacity="0.15" />
    </svg>
  );
};

export default CourtyardMotif;

