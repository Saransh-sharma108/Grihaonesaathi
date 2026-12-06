import React from 'react';

/**
 * ArtCorner
 * Delicate architectural corner motif with thin 0.8px line work and stepped notch.
 */
export const ArtCorner = ({
  position = 'top-left', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  size = 24,
  strokeColor = 'var(--art-brass, #B39562)',
  strokeWidth = 0.8,
  className = '',
  style = {},
}) => {
  const isRight = position.includes('right');
  const isBottom = position.includes('bottom');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none ${className}`}
      style={{
        transform: `${isRight ? 'scaleX(-1)' : ''} ${isBottom ? 'scaleY(-1)' : ''}`.trim(),
        ...style,
      }}
      aria-hidden="true"
    >
      {/* Outer L Corner */}
      <path d="M 0 0 L 24 0 M 0 0 L 0 24" stroke={strokeColor} strokeWidth={strokeWidth} />
      {/* Stepped Inner Notch */}
      <path d="M 4 4 L 12 4 M 4 4 L 4 12" stroke={strokeColor} strokeWidth={strokeWidth} strokeOpacity="0.6" />
      {/* Accent Corner Dot */}
      <circle cx="4" cy="4" r="1.2" fill={strokeColor} />
    </svg>
  );
};

export default ArtCorner;

