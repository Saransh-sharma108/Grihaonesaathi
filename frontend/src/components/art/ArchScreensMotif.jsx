import React from 'react';

/**
 * ArchScreensMotif
 * Interpretation: Single, double and triple arch openings with varied proportions, scalloped or pointed,
 * drawn as thin outlines and flat translucent fills.
 * Variants:
 *  - 'cusped': Multi-foil scalloped cusped arch with layered translucent inner foils and keystone.
 *  - 'pointed': Slender pointed Mughal arch pair with central mullion and geometric spandrels.
 *  - 'arcade': Tripartite arcade screen with varied proportions, keystones, and architrave beam.
 */
export const ArchScreensMotif = ({
  variant = 'cusped',
  className = '',
  strokeColor = 'var(--color-text, #292B29)',
  fillColor = 'var(--art-sandstone, #D9C7A8)',
  accentColor = 'var(--art-terracotta, #B26A50)',
  opacity = 1,
  style = {},
}) => {
  if (variant === 'pointed') {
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
          <linearGradient id="pointed-grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={fillColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Architrave Top Lintel */}
        <line x1="40" y1="60" x2="560" y2="60" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" />
        <line x1="40" y1="72" x2="560" y2="72" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" />

        {/* Arch 1 (Left Pointed Arch) */}
        <path
          d="M 100 340 L 100 180 Q 100 110 200 90 Q 300 110 300 180 L 300 340"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.45"
          fill="url(#pointed-grad)"
        />
        {/* Inner Reveal */}
        <path
          d="M 120 340 L 120 185 Q 120 125 200 108 Q 280 125 280 185 L 280 340"
          stroke={strokeColor}
          strokeWidth="0.8"
          strokeOpacity="0.3"
          fill="none"
        />

        {/* Arch 2 (Right Pointed Arch) */}
        <path
          d="M 300 340 L 300 180 Q 300 110 400 90 Q 500 110 500 180 L 500 340"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.45"
          fill="url(#pointed-grad)"
        />
        {/* Inner Reveal */}
        <path
          d="M 320 340 L 320 185 Q 320 125 400 108 Q 480 125 480 185 L 480 340"
          stroke={strokeColor}
          strokeWidth="0.8"
          strokeOpacity="0.3"
          fill="none"
        />

        {/* Keystone Accents */}
        <polygon points="195,85 205,85 208,98 192,98" fill={accentColor} fillOpacity="0.7" />
        <polygon points="395,85 405,85 408,98 392,98" fill={accentColor} fillOpacity="0.7" />

        {/* Central Mullion Column */}
        <line x1="300" y1="60" x2="300" y2="340" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.5" />

        {/* Plinth Base */}
        <rect x="40" y="340" width="520" height="20" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" fill={fillColor} fillOpacity="0.1" />
      </svg>
    );
  }

  if (variant === 'arcade') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        {/* Tripartite Arcade Screen */}
        {/* Top Horizontal Parapet */}
        <rect x="30" y="50" width="540" height="24" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" fill="none" />
        <line x1="30" y1="62" x2="570" y2="62" stroke={accentColor} strokeWidth="0.8" strokeOpacity="0.5" />

        {/* Flanking Narrow Arches + Monumental Central Arch */}
        {/* Left Arch */}
        <path
          d="M 50 350 L 50 180 A 65 65 0 0 1 180 180 L 180 350"
          stroke={strokeColor}
          strokeWidth="1"
          strokeOpacity="0.35"
          fill={fillColor}
          fillOpacity="0.1"
        />
        {/* Center Monumental Arch */}
        <path
          d="M 210 350 L 210 160 A 90 90 0 0 1 390 160 L 390 350"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeOpacity="0.5"
          fill={fillColor}
          fillOpacity="0.18"
        />
        {/* Inner decorative arch rim on center */}
        <path
          d="M 226 350 L 226 166 A 74 74 0 0 1 374 166 L 374 350"
          stroke={accentColor}
          strokeWidth="0.8"
          strokeOpacity="0.4"
          fill="none"
        />
        {/* Right Arch */}
        <path
          d="M 420 350 L 420 180 A 65 65 0 0 1 550 180 L 550 350"
          stroke={strokeColor}
          strokeWidth="1"
          strokeOpacity="0.35"
          fill={fillColor}
          fillOpacity="0.1"
        />

        {/* Keystones */}
        <rect x="110" y="110" width="10" height="12" fill={accentColor} fillOpacity="0.6" />
        <polygon points="295,65 305,65 308,80 292,80" fill={accentColor} fillOpacity="0.8" />
        <rect x="480" y="110" width="10" height="12" fill={accentColor} fillOpacity="0.6" />

        {/* Base Plinth */}
        <line x1="30" y1="350" x2="570" y2="350" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.4" />
      </svg>
    );
  }

  // Default: 'cusped' (Multi-foil scalloped cusped arch)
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
        <linearGradient id="cusped-fill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={fillColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Spandrel Framing Box */}
      <rect x="80" y="30" width="440" height="340" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" fill="none" />
      <rect x="95" y="45" width="410" height="310" stroke={strokeColor} strokeWidth="0.7" strokeDasharray="4 4" strokeOpacity="0.2" fill="none" />

      {/* Multi-foil Scalloped Cusped Arch Path */}
      <path
        d="M 130 355 L 130 200 
           A 35 35 0 0 1 165 160 
           A 35 35 0 0 1 220 120 
           A 35 35 0 0 1 300 80 
           A 35 35 0 0 1 380 120 
           A 35 35 0 0 1 435 160 
           A 35 35 0 0 1 470 200 
           L 470 355 Z"
        fill="url(#cusped-fill)"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeOpacity="0.5"
      />

      {/* Inner Concentric Scallop Foil Accent */}
      <path
        d="M 150 355 L 150 210 
           A 28 28 0 0 1 180 175 
           A 28 28 0 0 1 230 140 
           A 28 28 0 0 1 300 105 
           A 28 28 0 0 1 370 140 
           A 28 28 0 0 1 420 175 
           A 28 28 0 0 1 450 210 
           L 450 355"
        stroke={accentColor}
        strokeWidth="0.9"
        strokeOpacity="0.45"
        fill="none"
      />

      {/* Crown Apex Finial Keystone */}
      <polygon points="296,65 304,65 307,80 293,80" fill={accentColor} fillOpacity="0.75" />
      <circle cx="300" cy="55" r="3" fill={accentColor} fillOpacity="0.8" />

      {/* Spandrel Corner Rosettes */}
      <circle cx="130" cy="70" r="8" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" fill="none" />
      <circle cx="130" cy="70" r="3" fill={accentColor} fillOpacity="0.4" />
      <circle cx="470" cy="70" r="8" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" fill="none" />
      <circle cx="470" cy="70" r="3" fill={accentColor} fillOpacity="0.4" />
    </svg>
  );
};

export default ArchScreensMotif;

