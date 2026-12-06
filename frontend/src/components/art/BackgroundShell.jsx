import React from 'react';

/**
 * BackgroundShell
 * Clean, solid background engine for Griha Saathi.
 *
 * All decorative shapes, architectural outlines, textures, gradients,
 * and decorative lines have been completely removed.
 * Preserves the solid warm cream/ivory foundation with zero visual distractions.
 */
export const BackgroundShell = ({ children }) => {
  return children ? <>{children}</> : null;
};

export default BackgroundShell;
