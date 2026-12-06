import React from 'react';

/**
 * StepwellMotif
 * Interpretation: Concentric stepped squares or diagonal stairs forming a descending geometric pattern (Baoli / Kund).
 * Variants:
 *  - 'pyramid': Concentric stepped square baoli geometry with cascading isometric terraces.
 *  - 'stairs': Diagonal zigzag descending stair network along an ashlar sandstone wall.
 *  - 'diamond': Inverted stepped diamond niche tessellation pattern.
 */
export const StepwellMotif = ({
  variant = 'pyramid',
  className = '',
  strokeColor = 'var(--color-text, #292B29)',
  fillColor = 'var(--art-sandstone, #D9C7A8)',
  accentColor = 'var(--art-terracotta, #B26A50)',
  opacity = 1,
  style = {},
}) => {
  if (variant === 'stairs') {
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
          <linearGradient id="step-wall-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--art-sandstone, #D9C7A8)" stopOpacity="0.3" />
          </linearGradient>
        </defs>

        {/* Diagonal Descending Step Cascades (Baoli Stairs) */}
        {/* Cascade 1 - Left to Center */}
        <path
          d="M 50 50 L 100 50 L 100 80 L 150 80 L 150 110 L 200 110 L 200 140 L 250 140 L 250 170 L 300 170 L 300 200 L 250 200 L 250 230 L 200 230 L 200 260 L 150 260 L 150 290 L 100 290 L 100 320 L 50 320 Z"
          fill="url(#step-wall-grad)"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.4"
        />

        {/* Cascade 2 - Right to Center Mirror */}
        <path
          d="M 550 50 L 500 50 L 500 80 L 450 80 L 450 110 L 400 110 L 400 140 L 350 140 L 350 170 L 300 170 L 300 200 L 350 200 L 350 230 L 400 230 L 400 260 L 450 260 L 450 290 L 500 290 L 500 320 L 550 320 Z"
          fill={fillColor}
          fillOpacity="0.2"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeOpacity="0.4"
        />

        {/* Central Landing Platform */}
        <rect x="270" y="170" width="60" height="30" fill={accentColor} fillOpacity="0.15" stroke={accentColor} strokeWidth="1" strokeOpacity="0.6" />

        {/* Horizontal Stone Masonry Coursing Lines */}
        {[80, 140, 200, 260, 320].map((y) => (
          <line key={`h-course-${y}`} x1="50" y1={y} x2="550" y2={y} stroke={strokeColor} strokeWidth="0.7" strokeDasharray="6 4" strokeOpacity="0.2" />
        ))}

        {/* Water Level / Deep Basin Reflection at Bottom */}
        <path d="M 100 350 Q 300 330 500 350 L 500 380 L 100 380 Z" fill={fillColor} fillOpacity="0.3" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
      </svg>
    );
  }

  if (variant === 'diamond') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        {/* Inverted Stepped Diamond Niches */}
        {[-1, 0, 1].map((col) => {
          const cx = 300 + col * 160;
          return [0, 1].map((row) => {
            const cy = 130 + row * 140;
            return (
              <g key={`diamond-${col}-${row}`}>
                {/* Outer Diamond */}
                <polygon
                  points={`${cx},${cy - 50} ${cx + 70},${cy} ${cx},${cy + 50} ${cx - 70},${cy}`}
                  stroke={strokeColor}
                  strokeWidth="1.2"
                  strokeOpacity="0.35"
                  fill="none"
                />
                {/* Step 1 */}
                <polygon
                  points={`${cx},${cy - 36} ${cx + 50},${cy} ${cx},${cy + 36} ${cx - 50},${cy}`}
                  stroke={strokeColor}
                  strokeWidth="0.9"
                  strokeOpacity="0.3"
                  fill={fillColor}
                  fillOpacity="0.15"
                />
                {/* Step 2 */}
                <polygon
                  points={`${cx},${cy - 22} ${cx + 30},${cy} ${cx},${cy + 22} ${cx - 30},${cy}`}
                  stroke={strokeColor}
                  strokeWidth="0.8"
                  strokeOpacity="0.35"
                  fill="none"
                />
                {/* Deep Niche Center */}
                <polygon
                  points={`${cx},${cy - 10} ${cx + 14},${cy} ${cx},${cy + 10} ${cx - 14},${cy}`}
                  fill={accentColor}
                  fillOpacity="0.25"
                  stroke={accentColor}
                  strokeWidth="1"
                  strokeOpacity="0.5"
                />
              </g>
            );
          });
        })}

        {/* Connecting Triangular Flight Lines */}
        <line x1="140" y1="130" x2="300" y2="270" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.2" strokeDasharray="3 3" />
        <line x1="460" y1="130" x2="300" y2="270" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.2" strokeDasharray="3 3" />
      </svg>
    );
  }

  // Default: 'pyramid' (Concentric stepped squares)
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
        <linearGradient id="pyramid-shadow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={fillColor} stopOpacity="0.4" />
          <stop offset="100%" stopColor="var(--art-ivory, #F5F0E7)" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Isometric Concentric Stepped Pyramid / Baoli Kund */}
      {/* Tier 1 - Outermost Rim */}
      <polygon points="300,30 540,160 300,350 60,160" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.4" fill="none" />
      {/* Tier 2 */}
      <polygon points="300,60 495,160 300,320 105,160" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.35" fill="url(#pyramid-shadow)" />
      {/* Tier 3 */}
      <polygon points="300,90 450,160 300,290 150,160" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.3" fill="none" />
      {/* Tier 4 */}
      <polygon points="300,120 405,160 300,260 195,160" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" fill={fillColor} fillOpacity="0.15" />
      {/* Tier 5 - Sunken Basin */}
      <polygon points="300,145 360,160 300,230 240,160" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.6" fill={accentColor} fillOpacity="0.2" />

      {/* Stepped Corner Stair Flights */}
      <line x1="60" y1="160" x2="240" y2="160" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" />
      <line x1="540" y1="160" x2="360" y2="160" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" />
      <line x1="300" y1="30" x2="300" y2="145" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" />
      <line x1="300" y1="350" x2="300" y2="230" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.3" />

      {/* Intermediate Isometric Step Ticks */}
      {[75, 105, 135].map((yOffset) => (
        <React.Fragment key={`tick-${yOffset}`}>
          <line x1={300 - yOffset * 0.8} y1={160} x2={300 - yOffset * 0.8} y2={160 + 10} stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
          <line x1={300 + yOffset * 0.8} y1={160} x2={300 + yOffset * 0.8} y2={160 + 10} stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" />
        </React.Fragment>
      ))}
    </svg>
  );
};

export default StepwellMotif;

