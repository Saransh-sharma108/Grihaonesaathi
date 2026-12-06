import React from 'react';
import { ArtCorner } from './ArtCorner';

/**
 * ArtFrame
 * Refined architectural border wrapper with subtle corner brackets.
 */
export const ArtFrame = ({
  children,
  className = '',
  cornerSize = 20,
  borderColor = 'var(--art-sandstone, #D9C7A8)',
  accentColor = 'var(--art-brass, #B39562)',
  style = {},
}) => {
  return (
    <div
      className={`relative rounded-heritage border p-4 transition-all duration-200 ${className}`}
      style={{ borderColor, ...style }}
    >
      <div className="absolute top-0 left-0">
        <ArtCorner position="top-left" size={cornerSize} strokeColor={accentColor} />
      </div>
      <div className="absolute top-0 right-0">
        <ArtCorner position="top-right" size={cornerSize} strokeColor={accentColor} />
      </div>
      <div className="absolute bottom-0 left-0">
        <ArtCorner position="bottom-left" size={cornerSize} strokeColor={accentColor} />
      </div>
      <div className="absolute bottom-0 right-0">
        <ArtCorner position="bottom-right" size={cornerSize} strokeColor={accentColor} />
      </div>
      {children}
    </div>
  );
};

export default ArtFrame;

