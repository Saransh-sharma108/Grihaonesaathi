import React from 'react';

/**
 * FloorPlanMotif
 * Interpretation: Thin architectural drawing lines: walls, door swings, room outlines, dimension ticks,
 * a north arrow, and coordinate grid lines.
 * Variants:
 *  - 'haveli': Traditional courtyard residential plan with central courtyard, vestibule, dimension ticks, and North arrow.
 *  - 'contemporary': Modern penthouse blueprint with 90-degree door swings, column grid dots, and terrace projection.
 *  - 'sitegrid': Architectural site coordinate grid with axis markers (A, B, C / 1, 2, 3), dimension lines with slash ticks, and scale indicator.
 */
export const FloorPlanMotif = ({
  variant = 'haveli',
  className = '',
  strokeColor = 'var(--color-text, #292B29)',
  fillColor = 'var(--art-sandstone, #D9C7A8)',
  accentColor = 'var(--art-terracotta, #B26A50)',
  opacity = 0.6,
  style = {},
}) => {
  if (variant === 'contemporary') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        {/* Subtle Background Grid Lines */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={`c-grid-v-${i}`} x1={60 + i * 80} y1="30" x2={60 + i * 80} y2="370" stroke={strokeColor} strokeWidth="0.4" strokeOpacity="0.15" />
        ))}
        {[0, 1, 2, 3, 4].map((j) => (
          <line key={`c-grid-h-${j}`} x1="40" y1={50 + j * 75} x2="560" y2={50 + j * 75} stroke={strokeColor} strokeWidth="0.4" strokeOpacity="0.15" />
        ))}

        {/* Outer Living Walls (Double Stroke) */}
        <rect x="80" y="60" width="440" height="280" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.45" fill="none" />
        <rect x="86" y="66" width="428" height="268" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" fill="none" />

        {/* Living / Dining Partition */}
        <line x1="280" y1="66" x2="280" y2="240" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.4" />
        <line x1="284" y1="66" x2="284" y2="240" stroke={strokeColor} strokeWidth="0.6" strokeOpacity="0.3" />

        {/* Master Bedroom Partition */}
        <line x1="86" y1="200" x2="280" y2="200" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.4" />
        <line x1="86" y1="204" x2="280" y2="204" stroke={strokeColor} strokeWidth="0.6" strokeOpacity="0.3" />

        {/* Balcony / Terrace Projection (Dashed) */}
        <path d="M 400 348 L 520 348 L 520 280" stroke={accentColor} strokeWidth="0.9" strokeDasharray="4 3" strokeOpacity="0.5" fill="none" />
        <rect x="420" y="334" width="80" height="14" fill={fillColor} fillOpacity="0.2" stroke={strokeColor} strokeWidth="0.6" strokeOpacity="0.3" />

        {/* Door Swings (90-deg Arc + Radius Line) */}
        {/* Door 1 (Main Entrance) */}
        <path d="M 120 66 A 35 35 0 0 1 155 101" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.5" strokeDasharray="2 2" fill="none" />
        <line x1="120" y1="66" x2="155" y2="66" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.5" />

        {/* Door 2 (Bedroom Entry) */}
        <path d="M 245 204 A 30 30 0 0 1 275 234" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.5" strokeDasharray="2 2" fill="none" />
        <line x1="245" y1="204" x2="245" y2="234" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.5" />

        {/* Structural Column Dots */}
        {[80, 280, 520].map((cx) =>
          [60, 200, 340].map((cy) => (
            <rect key={`col-${cx}-${cy}`} x={cx - 3} y={cy - 3} width="6" height="6" fill={accentColor} fillOpacity="0.75" />
          ))
        )}

        {/* Dimension Extension Lines & Ticks */}
        <line x1="80" y1="365" x2="520" y2="365" stroke={strokeColor} strokeWidth="0.6" strokeOpacity="0.3" />
        <line x1="75" y1="360" x2="85" y2="370" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.5" />
        <line x1="275" y1="360" x2="285" y2="370" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.5" />
        <line x1="515" y1="360" x2="525" y2="370" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.5" />
        <text x="175" y="380" fill={strokeColor} fillOpacity="0.5" fontSize="10" fontFamily="sans-serif">5,400 mm</text>
        <text x="390" y="380" fill={strokeColor} fillOpacity="0.5" fontSize="10" fontFamily="sans-serif">6,800 mm</text>
      </svg>
    );
  }

  if (variant === 'sitegrid') {
    return (
      <svg
        viewBox="0 0 600 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full ${className}`}
        style={{ opacity, ...style }}
        aria-hidden="true"
      >
        {/* Architectural Site Coordinate Grid */}
        {/* Vertical Axis Lines (1, 2, 3, 4, 5) */}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 90 + i * 105;
          return (
            <g key={`axis-v-${i}`}>
              <line x1={x} y1="40" x2={x} y2="350" stroke={strokeColor} strokeWidth="0.6" strokeDasharray="8 4 2 4" strokeOpacity="0.3" />
              {/* Bubble Indicator */}
              <circle cx={x} cy="25" r="10" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.5" fill="none" />
              <text x={x} y="29" fill={strokeColor} fillOpacity="0.7" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
                {i + 1}
              </text>
            </g>
          );
        })}

        {/* Horizontal Axis Lines (A, B, C, D) */}
        {[0, 1, 2, 3].map((j) => {
          const y = 80 + j * 85;
          const label = String.fromCharCode(65 + j); // A, B, C, D
          return (
            <g key={`axis-h-${j}`}>
              <line x1="60" y1={y} x2="540" y2={y} stroke={strokeColor} strokeWidth="0.6" strokeDasharray="8 4 2 4" strokeOpacity="0.3" />
              {/* Bubble Indicator */}
              <circle cx="45" cy={y} r="10" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.5" fill="none" />
              <text x="45" y={y + 4} fill={strokeColor} fillOpacity="0.7" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
                {label}
              </text>
            </g>
          );
        })}

        {/* Site Survey Boundary Polygon */}
        <polygon points="120,110 480,95 495,310 140,325" stroke={accentColor} strokeWidth="1.2" strokeOpacity="0.6" fill={fillColor} fillOpacity="0.12" />

        {/* Architectural Scale Bar (0 - 5m - 10m) */}
        <g transform="translate(380, 370)">
          <line x1="0" y1="0" x2="120" y2="0" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.6" />
          <line x1="0" y1="-4" x2="0" y2="4" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.6" />
          <line x1="60" y1="-4" x2="60" y2="4" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.6" />
          <line x1="120" y1="-4" x2="120" y2="4" stroke={strokeColor} strokeWidth="1" strokeOpacity="0.6" />
          <text x="0" y="-8" fill={strokeColor} fillOpacity="0.6" fontSize="9" textAnchor="middle" fontFamily="sans-serif">0</text>
          <text x="60" y="-8" fill={strokeColor} fillOpacity="0.6" fontSize="9" textAnchor="middle" fontFamily="sans-serif">5m</text>
          <text x="120" y="-8" fill={strokeColor} fillOpacity="0.6" fontSize="9" textAnchor="middle" fontFamily="sans-serif">10m</text>
        </g>
      </svg>
    );
  }

  // Default: 'haveli' (Courtyard residential floor plan with North arrow)
  return (
    <svg
      viewBox="0 0 600 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full h-full ${className}`}
      style={{ opacity, ...style }}
      aria-hidden="true"
    >
      {/* Outer Thick Haveli Walls */}
      <rect x="70" y="50" width="460" height="300" stroke={strokeColor} strokeWidth="1.5" strokeOpacity="0.5" fill="none" />
      <rect x="78" y="58" width="444" height="284" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.3" fill="none" />

      {/* Central Chowk / Courtyard Void */}
      <rect x="220" y="130" width="160" height="140" fill={fillColor} fillOpacity="0.18" stroke={strokeColor} strokeWidth="1.2" strokeOpacity="0.45" />
      <rect x="235" y="145" width="130" height="110" stroke={accentColor} strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.4" fill="none" />
      <text x="300" y="205" fill={strokeColor} fillOpacity="0.45" fontSize="11" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1">
        CHOWK
      </text>

      {/* Surrounding Haveli Rooms & Chambers */}
      {/* North Verandah / Dalani */}
      <line x1="78" y1="130" x2="522" y2="130" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.35" />
      {/* South Verandah */}
      <line x1="78" y1="270" x2="522" y2="270" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.35" />
      {/* West Chambers */}
      <line x1="220" y1="58" x2="220" y2="342" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.35" />
      {/* East Chambers */}
      <line x1="380" y1="58" x2="380" y2="342" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.35" />

      {/* Entrance Deorhi Vestibule (Bottom Center) */}
      <rect x="270" y="334" width="60" height="16" fill="var(--art-ivory, #F5F0E7)" stroke={strokeColor} strokeWidth="0.9" strokeOpacity="0.5" />
      <text x="300" y="325" fill={strokeColor} fillOpacity="0.5" fontSize="9" textAnchor="middle" fontFamily="sans-serif">
        DEORHI
      </text>

      {/* North Arrow Symbol (Top Right) */}
      <g transform="translate(480, 85)">
        <circle cx="0" cy="0" r="18" stroke={strokeColor} strokeWidth="0.8" strokeOpacity="0.4" fill="none" />
        {/* Needle */}
        <polygon points="0,-14 4,0 0,4" fill={accentColor} fillOpacity="0.8" />
        <polygon points="0,-14 -4,0 0,4" fill={strokeColor} fillOpacity="0.5" />
        <polygon points="0,4 3,14 0,10" fill={strokeColor} fillOpacity="0.3" />
        <polygon points="0,4 -3,14 0,10" fill={strokeColor} fillOpacity="0.2" />
        <text x="0" y="-18" fill={accentColor} fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">N</text>
      </g>
    </svg>
  );
};

export default FloorPlanMotif;

