import React from 'react';

/**
 * ArtBackground
 * Clean, solid background component for Griha Saathi.
 * Preserves the solid warm cream/ivory background with zero decorative clutter.
 */
export const ArtBackground = ({ children }) => {
  return children ? <>{children}</> : null;
};

export default ArtBackground;
