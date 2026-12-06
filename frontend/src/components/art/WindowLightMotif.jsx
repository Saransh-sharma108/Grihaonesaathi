import React, { useId } from 'react';

/**
 * WindowLightMotif
 * Interpretation: Soft, angled bands of light and the shadow pattern of a lattice cast on a wall or floor.
 * Variants:
 *  - 'shaft': Morning 45-degree diagonal sunlight beam with projected diamond lattice shadows.
 *  - 'wash': Soft atmospheric ambient light wash with gentle warm gradient falloff.
 *  - 'clerestory': High clerestory horizontal light slit creating an elongated trapezoidal light pool on the floor/wall.
 */
export const WindowLightMotif = ({
  variant = 'shaft',
  className = '',
  lightColor = 'var(--art-sandstone, #D9C7A8)',
  shadowColor = 'var(--color-text, #292B29)',
  opacity = 0.35,
  style = {},
}) => {
  const gradientId = useId();

  if (variant === 'wash') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full pointer-events-none ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`wash-light-${gradientId}`} cx="15%" cy="10%" r="75%">
            <stop offset="0%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.9" />
            <stop offset="45%" stopColor={lightColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#wash-light-${gradientId})`} />
      </svg>
    );
  }

  if (variant === 'clerestory') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full pointer-events-none ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`clere-grad-${gradientId}`} x1="0%" y1="0%" x2="60%" y2="100%">
            <stop offset="0%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.85" />
            <stop offset="60%" stopColor={lightColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* High Clerestory Window Slit at Top Left */}
        <rect x="30" y="20" width="160" height="18" fill="var(--color-surface, #FFFFFF)" stroke={shadowColor} strokeWidth="0.8" strokeOpacity="0.3" />
        <line x1="70" y1="20" x2="70" y2="38" stroke={shadowColor} strokeWidth="0.6" strokeOpacity="0.25" />
        <line x1="110" y1="20" x2="110" y2="38" stroke={shadowColor} strokeWidth="0.6" strokeOpacity="0.25" />
        <line x1="150" y1="20" x2="150" y2="38" stroke={shadowColor} strokeWidth="0.6" strokeOpacity="0.25" />

        {/* Projected Trapezoidal Light Pool */}
        <polygon points="30,38 190,38 480,380 80,380" fill={`url(#clere-grad-${gradientId})`} />

        {/* Soft Linear Light Strands */}
        <line x1="30" y1="38" x2="80" y2="380" stroke="var(--art-ivory, #F5F0E7)" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="190" y1="38" x2="480" y2="380" stroke="var(--art-ivory, #F5F0E7)" strokeWidth="1" strokeOpacity="0.4" />
      </svg>
    );
  }

  // Default: 'shaft' (45-degree diagonal sunlight beam with lattice shadow)
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full pointer-events-none ${className}`}
      style={{ opacity, ...style }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`shaft-grad-${gradientId}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.9" />
          <stop offset="35%" stopColor={lightColor} stopOpacity="0.45" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* 45-degree Angled Sunlight Beam */}
      <polygon points="0,0 260,0 580,400 140,400" fill={`url(#shaft-grad-${gradientId})`} />

      {/* Cast Lattice Shadow Diamonds on Projected Surface */}
      {[0, 1, 2, 3, 4].map((row) => {
        const y = 80 + row * 60;
        return [0, 1, 2, 3].map((col) => {
          const x = 90 + col * 75 + row * 40;
          return (
            <polygon
              key={`shadow-diamond-${row}-${col}`}
              points={`${x},${y - 14} ${x + 22},${y} ${x},${y + 14} ${x - 22},${y}`}
              stroke={shadowColor}
              strokeWidth="0.7"
              strokeOpacity="0.12"
              fill={shadowColor}
              fillOpacity="0.04"
            />
          );
        });
      })}

      {/* Boundary Rays */}
      <line x1="0" y1="0" x2="140" y2="400" stroke="var(--art-ivory, #F5F0E7)" strokeWidth="1.2" strokeOpacity="0.6" />
      <line x1="260" y1="0" x2="580" y2="400" stroke="var(--art-ivory, #F5F0E7)" strokeWidth="1.2" strokeOpacity="0.5" />
    </svg>
  );
};

export default WindowLightMotif;

