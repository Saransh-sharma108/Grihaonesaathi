import React from 'react';

/**
 * NicheElement - Recessed Architectural Alcove / Jharokha Niche
 * Interior radial ambient shadow creating an illusion of spatial depth into the wall surface.
 */
export function NicheElement({
  width = 120,
  height = 180,
  className = '',
  colorHighlight = '#EBDDBF', // Champagne
  colorSurface = '#D9C7A8',   // Sandstone
  colorShadow = '#8B7D6B',    // Taupe
  colorDeep = '#4A3B2C',
  opacity = 1,
}) {
  const radius = width * 0.45;
  const archTopY = height * 0.15 + radius;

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
        {/* Niche interior ambient shadow (upper deep shadow, bottom ambient light) */}
        <radialGradient id={`niche-radial-${width}-${height}`} cx="45%" cy="30%" r="75%">
          <stop offset="0%" stopColor={colorDeep} stopOpacity="0.9" />
          <stop offset="60%" stopColor={colorShadow} stopOpacity="0.65" />
          <stop offset="100%" stopColor={colorSurface} stopOpacity="0.3" />
        </radialGradient>

        {/* Outer frame trim */}
        <linearGradient id={`niche-trim-${width}-${height}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colorHighlight} />
          <stop offset="100%" stopColor={colorShadow} />
        </linearGradient>
      </defs>

      {/* Outer Wall Molding / Arch Trim */}
      <path
        d={`
          M ${(width - radius * 2) / 2 - 8} ${height - 10}
          V ${archTopY}
          A ${radius + 8} ${radius + 8} 0 0 1 ${(width + radius * 2) / 2 + 8} ${archTopY}
          V ${height - 10}
          Z
        `}
        fill={`url(#niche-trim-${width}-${height})`}
        stroke={colorShadow}
        strokeWidth="1"
      />

      {/* Recessed Niche Cavity */}
      <path
        d={`
          M ${(width - radius * 2) / 2} ${height - 14}
          V ${archTopY}
          A ${radius} ${radius} 0 0 1 ${(width + radius * 2) / 2} ${archTopY}
          V ${height - 14}
          Z
        `}
        fill={`url(#niche-radial-${width}-${height})`}
      />

      {/* Recessed Plinth Sill */}
      <rect
        x={(width - radius * 2) / 2 - 12}
        y={height - 14}
        width={radius * 2 + 24}
        height="8"
        rx="2"
        fill={colorHighlight}
        stroke={colorShadow}
        strokeWidth="0.8"
      />
    </svg>
  );
}

export default NicheElement;

