import React from 'react';

/**
 * SteppedFacadeElement - Stepped Architectural Wall / Terrace
 * Multilevel stepped geometry with progressive depth planes and angled shadow surfaces.
 */
export function SteppedFacadeElement({
  width = 320,
  height = 180,
  steps = 4,
  direction = 'left', // 'left' = stairs down from left to right, 'right' = opposite
  className = '',
  colorHighlight = '#EBDDBF', // Champagne
  colorSurface = '#D9C7A8',   // Sandstone
  colorShadow = '#8B7D6B',    // Taupe
  colorDeep = '#5C4E3F',
  opacity = 1,
}) {
  const stepWidth = width / steps;
  const stepHeight = height / steps;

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
        <linearGradient id={`stepped-light-${width}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={colorHighlight} />
          <stop offset="100%" stopColor={colorSurface} />
        </linearGradient>

        <linearGradient id={`stepped-shade-${width}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={colorShadow} />
          <stop offset="100%" stopColor={colorDeep} />
        </linearGradient>
      </defs>

      {/* Stepped Wall Levels */}
      {Array.from({ length: steps }).map((_, i) => {
        const x = direction === 'left' ? i * stepWidth : width - (i + 1) * stepWidth;
        const currentH = height - (steps - 1 - i) * stepHeight;
        const y = height - currentH;

        return (
          <g key={i}>
            {/* Front vertical face */}
            <rect
              x={x}
              y={y}
              width={stepWidth}
              height={currentH}
              fill={`url(#stepped-light-${width})`}
              stroke={colorShadow}
              strokeWidth="0.8"
            />

            {/* Depth side shadow band */}
            <rect
              x={direction === 'left' ? x + stepWidth - 8 : x}
              y={y}
              width="8"
              height={currentH}
              fill={`url(#stepped-shade-${width})`}
              opacity="0.65"
            />

            {/* Top horizontal coping ledge */}
            <rect
              x={x}
              y={y}
              width={stepWidth}
              height="4"
              fill={colorHighlight}
            />
          </g>
        );
      })}
    </svg>
  );
}

export default SteppedFacadeElement;

