import React from 'react';

/**
 * ScreenElement - Geometric Perforated Architectural Screen
 * Subtle geometric lattice pattern creating architectural shadow projections with high transparency.
 */
export function ScreenElement({
  width = 160,
  height = 200,
  className = '',
  colorStroke = '#8B7D6B',
  colorFill = '#D9C7A8',
  opacity = 0.4,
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
        <pattern id="arch-screen-pattern" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
          {/* Subtle Octagonal Geometric Geometry */}
          <rect x="0" y="0" width="24" height="24" fill="none" stroke={colorStroke} strokeWidth="0.5" strokeOpacity="0.35" />
          <polygon points="12,2 22,12 12,22 2,12" fill={colorFill} fillOpacity="0.1" stroke={colorStroke} strokeWidth="0.6" strokeOpacity="0.5" />
          <circle cx="12" cy="12" r="3" fill="none" stroke={colorStroke} strokeWidth="0.6" strokeOpacity="0.6" />
        </pattern>
      </defs>

      {/* Screen Frame Border */}
      <rect
        x="2"
        y="2"
        width={width - 4}
        height={height - 4}
        rx="6"
        fill="url(#arch-screen-pattern)"
        stroke={colorStroke}
        strokeWidth="1.2"
        strokeOpacity="0.5"
      />
    </svg>
  );
}

export default ScreenElement;

