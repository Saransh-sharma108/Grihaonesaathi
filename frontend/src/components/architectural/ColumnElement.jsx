import React from 'react';

/**
 * ColumnElement - Architectural Fluted Colonnade Pillar
 * Fluted shaft with molded capital, plinth base, and cast directional shadow.
 */
export function ColumnElement({
  width = 60,
  height = 300,
  fluteCount = 5,
  className = '',
  colorHighlight = '#EBDDBF', // Champagne
  colorSurface = '#D9C7A8',   // Sandstone
  colorShadow = '#8B7D6B',    // Taupe
  colorDeep = '#5C4E3F',
  opacity = 1,
}) {
  const capitalHeight = 24;
  const baseHeight = 28;
  const shaftHeight = height - capitalHeight - baseHeight;
  const shaftWidth = width * 0.7;
  const shaftX = (width - shaftWidth) / 2;

  // Generate vertical fluting ridges
  const flutes = Array.from({ length: fluteCount }, (_, i) => {
    const x = shaftX + (shaftWidth / (fluteCount + 1)) * (i + 1);
    const isLit = i < fluteCount / 2;
    return {
      x,
      color: isLit ? colorHighlight : colorShadow,
      opacity: isLit ? 0.7 : 0.8,
    };
  });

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
        {/* Shaft cylindrical illumination (bright on left, shade on right) */}
        <linearGradient id={`col-shaft-${width}-${height}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={colorHighlight} />
          <stop offset="30%" stopColor={colorSurface} />
          <stop offset="70%" stopColor={colorShadow} />
          <stop offset="100%" stopColor={colorDeep} />
        </linearGradient>

        {/* Capital abacus gradient */}
        <linearGradient id={`col-cap-${width}-${height}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={colorHighlight} />
          <stop offset="100%" stopColor={colorShadow} />
        </linearGradient>
      </defs>

      {/* Cast Shadow on Ground */}
      <ellipse
        cx={width / 2 + 10}
        cy={height - 4}
        rx={width * 0.55}
        ry="6"
        fill="#000000"
        opacity="0.18"
      />

      {/* Column Base / Pedestal (Stepped) */}
      <rect
        x={(width - width * 0.95) / 2}
        y={height - baseHeight}
        width={width * 0.95}
        height={baseHeight * 0.4}
        rx="2"
        fill={colorShadow}
      />
      <rect
        x={(width - width * 0.82) / 2}
        y={height - baseHeight + baseHeight * 0.35}
        width={width * 0.82}
        height={baseHeight * 0.65}
        rx="1"
        fill={`url(#col-shaft-${width}-${height})`}
      />

      {/* Fluted Column Shaft */}
      <rect
        x={shaftX}
        y={capitalHeight}
        width={shaftWidth}
        height={shaftHeight}
        fill={`url(#col-shaft-${width}-${height})`}
      />

      {/* Vertical Flutes (Linear Channelling) */}
      {flutes.map((f, idx) => (
        <line
          key={idx}
          x1={f.x}
          y1={capitalHeight + 4}
          x2={f.x}
          y2={capitalHeight + shaftHeight - 4}
          stroke={f.color}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity={f.opacity}
        />
      ))}

      {/* Column Capital (Cornice / Abacus molding) */}
      <polygon
        points={`
          ${(width - width * 0.95) / 2},0 
          ${(width + width * 0.95) / 2},0 
          ${shaftX + shaftWidth},${capitalHeight} 
          ${shaftX},${capitalHeight}
        `}
        fill={`url(#col-cap-${width}-${height})`}
      />
      <rect
        x={(width - width * 0.98) / 2}
        y="0"
        width={width * 0.98}
        height={capitalHeight * 0.35}
        rx="1"
        fill={colorHighlight}
        stroke={colorShadow}
        strokeWidth="0.8"
      />
    </svg>
  );
}

export default ColumnElement;

