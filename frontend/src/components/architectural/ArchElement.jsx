import React from 'react';

/**
 * ArchElement - Parametric 3D Architectural Arch
 * Features extruded depth layers, upper-left directional illumination, and keystone detail.
 */
export function ArchElement({
  width = 160,
  height = 240,
  archWidth = 120,
  archHeight = 180,
  extrudeDepth = 20,
  className = '',
  colorHighlight = '#EBDDBF', // Champagne
  colorSurface = '#D9C7A8',   // Sandstone
  colorShadow = '#8B7D6B',    // Taupe
  colorDeep = '#5C4E3F',
  opacity = 1,
  showKeystone = true,
}) {
  const cx = width / 2;
  const radius = archWidth / 2;
  const archSpringY = height - archHeight + radius;
  const baseY = height;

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
        {/* Upper-left directional linear gradient */}
        <linearGradient id={`arch-face-${width}-${height}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={colorHighlight} />
          <stop offset="45%" stopColor={colorSurface} />
          <stop offset="100%" stopColor={colorShadow} />
        </linearGradient>

        {/* Intrados (inner soffit) shadow gradient */}
        <linearGradient id={`arch-intrados-${width}-${height}`} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor={colorShadow} stopOpacity="0.4" />
          <stop offset="50%" stopColor={colorDeep} stopOpacity="0.75" />
          <stop offset="100%" stopColor={colorDeep} stopOpacity="0.9" />
        </linearGradient>

        {/* Radial ambient occlusion */}
        <radialGradient id={`arch-ao-${width}-${height}`} cx="50%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
        </radialGradient>
      </defs>

      {/* 3D Extruded Depth (Back Shadow Layer) */}
      <path
        d={`
          M ${cx - radius + extrudeDepth / 2} ${baseY}
          V ${archSpringY + extrudeDepth / 2}
          A ${radius} ${radius} 0 0 1 ${cx + radius + extrudeDepth / 2} ${archSpringY + extrudeDepth / 2}
          V ${baseY}
          H ${cx + radius + 12}
          V ${archSpringY}
          A ${radius + 12} ${radius + 12} 0 0 0 ${cx - radius - 12} ${archSpringY}
          V ${baseY}
          Z
        `}
        fill={colorDeep}
        opacity="0.35"
      />

      {/* Arch Outer Pier & Voussoirs */}
      <path
        d={`
          M ${cx - radius - 16} ${baseY}
          V ${archSpringY}
          A ${radius + 16} ${radius + 16} 0 0 1 ${cx + radius + 16} ${archSpringY}
          V ${baseY}
          H ${cx + radius}
          V ${archSpringY}
          A ${radius} ${radius} 0 0 0 ${cx - radius} ${archSpringY}
          V ${baseY}
          Z
        `}
        fill={`url(#arch-face-${width}-${height})`}
      />

      {/* Intrados Inner Arch Soffit (Recessed Depth) */}
      <path
        d={`
          M ${cx - radius} ${baseY}
          V ${archSpringY}
          A ${radius} ${radius} 0 0 1 ${cx + radius} ${archSpringY}
          V ${baseY}
          Z
        `}
        fill={`url(#arch-intrados-${width}-${height})`}
      />

      {/* Inner Cavity Ambient Occlusion */}
      <path
        d={`
          M ${cx - radius} ${baseY}
          V ${archSpringY}
          A ${radius} ${radius} 0 0 1 ${cx + radius} ${archSpringY}
          V ${baseY}
          Z
        `}
        fill={`url(#arch-ao-${width}-${height})`}
      />

      {/* Arch Keystone Ornamentation at Apex */}
      {showKeystone && (
        <path
          d={`
            M ${cx - 7} ${archSpringY - radius - 18}
            L ${cx + 7} ${archSpringY - radius - 18}
            L ${cx + 9} ${archSpringY - radius + 4}
            L ${cx - 9} ${archSpringY - radius + 4}
            Z
          `}
          fill={colorHighlight}
          stroke={colorShadow}
          strokeWidth="1"
        />
      )}

      {/* Pier Impost Moldings */}
      <rect
        x={cx - radius - 20}
        y={archSpringY - 2}
        width="22"
        height="6"
        rx="1"
        fill={colorHighlight}
        stroke={colorShadow}
        strokeWidth="0.8"
      />
      <rect
        x={cx + radius - 2}
        y={archSpringY - 2}
        width="22"
        height="6"
        rx="1"
        fill={colorSurface}
        stroke={colorShadow}
        strokeWidth="0.8"
      />
    </svg>
  );
}

export default ArchElement;

