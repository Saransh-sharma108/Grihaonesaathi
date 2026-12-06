import React from 'react';

/**
 * SandstoneFacadeMotif
 * Interpretation: Stacked horizontal bands and window recesses suggesting stone coursing, with flat colour variation.
 * Variants:
 *  - 'coursing': Stacked horizontal ashlar masonry coursing with cantilevered chhajja cornice and vertical reveal joints.
 *  - 'perforated': Contemporary facade grid with alternating recessed window alcoves and solar fins.
 *  - 'plinth': Stepped podium plinth bands with warm sandstone tonal steps and beveled edges.
 */
export const SandstoneFacadeMotif = ({
  variant = 'coursing',
  className = '',
  strokeColor = 'var(--color-text, #292B29)',
  fillColor = 'var(--art-sandstone, #D9C7A8)',
  accentColor = 'var(--art-terracotta, #B26A50)',
  opacity = 1,
  style = {},
}) => {
  if (variant === 'perforated') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        {/* Modern Perforated Facade Grid */}
        <rect x="50" y="40" width="500" height="320" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.3" fill="none" />

        {/* 4 Rows of Window Recesses */}
        {[0, 1, 2, 3].map((row) => {
          const y = 60 + row * 72;
          return (
            <g key={`row-${row}`}>
              {/* Horizontal Floor Slab Line */}
              <line x1="50" y1={y} x2="550" y2={y} stroke={strokeColor} strokeWidth="1" strokeOpacity="0.35" />
              {/* 5 Window Bays */}
              {[0, 1, 2, 3, 4].map((col) => {
                const x = 75 + col * 96;
                const isRecessed = (row + col) % 2 === 0;
                return (
                  <g key={`bay-${row}-${col}`}>
                    <rect
                      x={x}
                      y={y + 12}
                      width="60"
                      height="48"
                      stroke={strokeColor}
                      strokeWidth="0.8"
                      strokeOpacity="0.4"
                      fill={isRecessed ? fillColor : 'none'}
                      fillOpacity={isRecessed ? 0.25 : 0}
                    />
                    {/* Solar Fin Vertical Louver */}
                    <line x1={x + 12} y1={y + 12} x2={x + 12} y2={y + 60} stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
                    {/* Shadow reveal on recessed bay */}
                    {isRecessed && (
                      <rect x={x} y={y + 12} width="12" height="48" fill={accentColor} fillOpacity="0.15" />
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    );
  }

  if (variant === 'plinth') {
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
          <linearGradient id="plinth-band-1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.9" />
            <stop offset="100%" stopColor={fillColor} stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Stepped Podium Plinth Bands */}
        {/* Tier 1 (Base Grounding) */}
        <polygon points="40,360 560,360 540,320 60,320" fill={fillColor} fillOpacity="0.25" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" />
        {/* Tier 2 */}
        <polygon points="70,320 530,320 510,270 90,270" fill="url(#plinth-band-1)" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.35" />
        {/* Tier 3 */}
        <polygon points="100,270 500,270 480,220 120,220" fill={fillColor} fillOpacity="0.18" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.3" />
        {/* Tier 4 (Crown Podium) */}
        <polygon points="130,220 470,220 450,160 150,160" fill={accentColor} fillOpacity="0.1" stroke={accentColor} strokeWidth="1" strokeOpacity="0.5" />

        {/* Architectural Bevel Guides */}
        <line x1="40" y1="360" x2="150" y2="160" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" strokeDasharray="4 3" />
        <line x1="560" y1="360" x2="450" y2="160" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.25" strokeDasharray="4 3" />

        {/* Central Dedication Niche on Tier 4 */}
        <rect x="250" y="175" width="100" height="35" stroke={accentColor} strokeWidth="0.8" strokeOpacity="0.6" fill="none" />
        <line x1="250" y1="192" x2="350" y2="192" stroke={strokeColor} strokeWidth="0.6" strokeOpacity="0.3" />
      </svg>
    );
  }

  // Default: 'coursing' (Ashlar masonry coursing with cantilevered chhajja)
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
        <linearGradient id="coursing-stone" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={fillColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Cantilevered Stone Chhajja / Cornice Overhang */}
      <polygon points="30,40 570,40 550,65 50,65" fill={fillColor} fillOpacity="0.35" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.45" />
      <line x1="30" y1="40" x2="570" y2="40" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.5" />
      {/* Stone Bracket Notches under Chhajja */}
      {[80, 160, 240, 320, 400, 480].map((bx) => (
        <polygon key={`bracket-${bx}`} points={`${bx},65 ${bx + 16},65 ${bx + 8},80`} fill={accentColor} fillOpacity="0.45" />
      ))}

      {/* Horizontal Ashlar Masonry Courses */}
      {[80, 130, 180, 230, 280, 330, 380].map((cy, idx) => (
        <React.Fragment key={`course-${cy}`}>
          {/* Main Horizontal Joint */}
          <line x1="40" y1={cy} x2="560" y2={cy} stroke={strokeColor} strokeWidth={idx % 2 === 0 ? 1 : 0.7} strokeOpacity="0.3" />
          {/* Staggered Vertical Ashlar Joints */}
          {[0, 1, 2, 3, 4].map((vIdx) => {
            const shift = (idx % 2) * 45;
            const vx = 90 + vIdx * 105 + shift;
            if (vx < 540) {
              return (
                <line
                  key={`v-joint-${idx}-${vIdx}`}
                  x1={vx}
                  y1={cy}
                  x2={vx}
                  y2={cy + 50}
                  stroke={strokeColor}
                  strokeWidth="0.6"
                  strokeOpacity="0.2"
                />
              );
            }
            return null;
          })}
        </React.Fragment>
      ))}

      {/* Recessed Window Reveal Opening in Masonry */}
      <rect x="230" y="145" width="140" height="120" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" fill="url(#coursing-stone)" />
      <rect x="245" y="160" width="110" height="90" stroke={accentColor} strokeWidth="0.8" strokeOpacity="0.5" fill="none" />
      <line x1="300" y1="160" x2="300" y2="250" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
    </svg>
  );
};

export default SandstoneFacadeMotif;

