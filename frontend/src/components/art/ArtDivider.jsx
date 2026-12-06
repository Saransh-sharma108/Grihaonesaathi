import React from 'react';

/**
 * ArtDivider
 * Minimalist architectural 1px divider rule with center diamond or brass dot accent.
 */
export const ArtDivider = ({
  className = '',
  accent = 'diamond', // 'diamond' | 'dot' | 'stepped' | 'plain'
  color = 'var(--art-sandstone, #D9C7A8)',
  accentColor = 'var(--art-brass, #B39562)',
  opacity = 0.8,
}) => {
  return (
    <div className={`relative flex items-center justify-center my-6 ${className}`} style={{ opacity }} aria-hidden="true">
      <div className="flex-1 h-[1px]" style={{ backgroundColor: color }} />
      {accent === 'diamond' && (
        <div className="mx-3 w-2.5 h-2.5 rotate-45 border border-current" style={{ borderColor: accentColor }} />
      )}
      {accent === 'dot' && (
        <div className="mx-3 w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
      )}
      {accent === 'stepped' && (
        <div className="mx-3 flex items-center gap-1">
          <div className="w-1 h-2" style={{ backgroundColor: accentColor }} />
          <div className="w-1.5 h-3" style={{ backgroundColor: accentColor }} />
          <div className="w-1 h-2" style={{ backgroundColor: accentColor }} />
        </div>
      )}
      <div className="flex-1 h-[1px]" style={{ backgroundColor: color }} />
    </div>
  );
};

export default ArtDivider;

