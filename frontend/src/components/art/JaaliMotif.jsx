import React, { useId } from 'react';

/**
 * JaaliMotif
 * Interpretation: A small set of tileable lattice patterns (star, hexagon, interlaced square) used at low opacity.
 * Variants:
 *  - 'star': Hexagonal geometric star lattice with 6-point intersecting rosettes.
 *  - 'octagram': Interlaced octagonal square jaali screen with micro-perforations.
 *  - 'chevron': Contemporary minimal diagonal chevron lattice with rhythmic airiness.
 */
export const JaaliMotif = ({
  variant = 'star',
  className = '',
  strokeColor = 'var(--color-text, #292B29)',
  fillColor = 'transparent',
  opacity = 0.08, // Low opacity per art direction rules
  style = {},
  width = '100%',
  height = '100%',
}) => {
  const patternId = useId();

  if (variant === 'octagram') {
    return (
      <svg
        width={width}
        height={height}
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full pointer-events-none ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        <defs>
          <pattern id={`jaali-oct-${patternId}`} width="40" height="40" patternUnits="userSpaceOnUse">
            {/* Square 1 */}
            <rect x="6" y="6" width="28" height="28" stroke={strokeColor} strokeWidth="0.8" fill={fillColor} />
            {/* 45-deg Rotated Square forming 8-point star */}
            <rect
              x="6"
              y="6"
              width="28"
              height="28"
              transform="rotate(45 20 20)"
              stroke={strokeColor}
              strokeWidth="0.8"
              fill={fillColor}
            />
            {/* Center micro diamond */}
            <polygon points="20,16 24,20 20,24 16,20" stroke={strokeColor} strokeWidth="0.6" fill="none" />
            {/* Corner connecting nodes */}
            <circle cx="0" cy="0" r="1.5" fill={strokeColor} />
            <circle cx="40" cy="0" r="1.5" fill={strokeColor} />
            <circle cx="0" cy="40" r="1.5" fill={strokeColor} />
            <circle cx="40" cy="40" r="1.5" fill={strokeColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#jaali-oct-${patternId})`} />
      </svg>
    );
  }

  if (variant === 'chevron') {
    return (
      <svg
        width={width}
        height={height}
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full pointer-events-none ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        <defs>
          <pattern id={`jaali-chev-${patternId}`} width="32" height="32" patternUnits="userSpaceOnUse">
            {/* Minimalist modern diagonal chevron lattice */}
            <path d="M 0 16 L 16 0 L 32 16 L 16 32 Z" stroke={strokeColor} strokeWidth="0.8" fill="none" />
            <line x1="16" y1="0" x2="16" y2="32" stroke={strokeColor} strokeWidth="0.6" strokeDasharray="2 2" />
            <line x1="0" y1="16" x2="32" y2="16" stroke={strokeColor} strokeWidth="0.6" strokeDasharray="2 2" />
            <circle cx="16" cy="16" r="1.2" fill={strokeColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#jaali-chev-${patternId})`} />
      </svg>
    );
  }

  // Default: 'star' (Hexagonal star geometric lattice)
  return (
    <svg
      width={width}
      height={height}
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full pointer-events-none ${className}`}
      style={{ opacity, ...style }}
      aria-hidden="true"
    >
      <defs>
        <pattern id={`jaali-star-${patternId}`} width="48" height="48" patternUnits="userSpaceOnUse">
          {/* Hexagonal Star Lines */}
          <polygon
            points="24,4 32,16 46,16 36,26 40,40 24,32 8,40 12,26 2,16 16,16"
            stroke={strokeColor}
            strokeWidth="0.8"
            fill={fillColor}
          />
          {/* Concentric inner hexagon */}
          <polygon points="24,14 30,19 30,29 24,34 18,29 18,19" stroke={strokeColor} strokeWidth="0.6" fill="none" />
          {/* Outer intersecting node circles */}
          <circle cx="24" cy="24" r="1.5" fill={strokeColor} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#jaali-star-${patternId})`} />
    </svg>
  );
};

export default JaaliMotif;

