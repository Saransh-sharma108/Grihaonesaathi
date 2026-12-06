import React from 'react';

/**
 * PlinthElement - Stepped Architectural Podium / Plinth
 * Multi-tiered beveled base that anchors containers and foreground structures.
 */
export function PlinthElement({
  width = 400,
  height = 40,
  className = '',
  colorHighlight = '#EBDDBF', // Champagne
  colorSurface = '#D9C7A8',   // Sandstone
  colorShadow = '#8B7D6B',    // Taupe
  colorDeep = '#5C4E3F',
  opacity = 1,
}) {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 pointer-events-none select-none ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`plinth-face-${width}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={colorHighlight} />
          <stop offset="50%" stopColor={colorSurface} />
          <stop offset="100%" stopColor={colorShadow} />
        </linearGradient>

        <linearGradient id={`plinth-base-${width}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={colorShadow} />
          <stop offset="100%" stopColor={colorDeep} />
        </linearGradient>
      </defs>

      {/* Ground Contact Shadow */}
      <rect
        x="10"
        y={height - 6}
        width={width - 20}
        height="6"
        rx="3"
        fill="#000000"
        opacity="0.15"
      />

      {/* Bottom Sub-Plinth */}
      <rect
        x="6"
        y={height - 18}
        width={width - 12}
        height="14"
        rx="2"
        fill={`url(#plinth-base-${width})`}
      />

      {/* Middle Bevel */}
      <polygon
        points={`
          16,${height - 24} 
          ${width - 16},${height - 24} 
          ${width - 6},${height - 18} 
          6,${height - 18}
        `}
        fill={colorShadow}
        opacity="0.8"
      />

      {/* Top Stepped Platform */}
      <rect
        x="16"
        y="4"
        width={width - 32}
        height={height - 26}
        rx="2"
        fill={`url(#plinth-face-${width})`}
      />

      {/* Top Highlight Rim */}
      <line
        x1="18"
        y1="5"
        x2={width - 18}
        y2="5"
        stroke={colorHighlight}
        strokeWidth="1.5"
      />
    </svg>
  );
}

export default PlinthElement;

