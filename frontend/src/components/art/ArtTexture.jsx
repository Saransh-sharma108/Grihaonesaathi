import React, { useId } from 'react';

/**
 * ArtTexture
 * Microscopic sandstone & paper grain texture using SVG turbulence filter.
 * Optimized, pure vector, zero raster assets, low opacity (~3-5%), and disabled for data-saver.
 */
export const ArtTexture = ({
  className = '',
  opacity = 0.04,
  style = {},
}) => {
  const filterId = useId();

  return (
    <div
      className={`absolute inset-0 pointer-events-none select-none overflow-hidden print:hidden ${className}`}
      style={{ opacity, ...style }}
      aria-hidden="true"
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <filter id={`sandstone-grain-${filterId}`} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="0.8 0 0 0 0.1  0 0.7 0 0 0.08  0 0 0.6 0 0.05  0 0 0 1 0"
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#sandstone-grain-${filterId})`} />
      </svg>
    </div>
  );
};

export default ArtTexture;

