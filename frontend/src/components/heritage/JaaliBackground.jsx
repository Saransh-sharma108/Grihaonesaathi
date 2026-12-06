import React from 'react';

/**
 * JaaliBackground — Clean Ambient Container (Pattern-free for high legibility)
 * In accordance with the streamlined UI/UX guidelines:
 * Replaces heavy geometric lattice screens with clean, serene solid surfaces.
 */
export default function JaaliBackground({
  className = '',
  children,
}) {
  return (
    <div className={`relative ${className}`}>
      <div className="relative z-10">{children}</div>
    </div>
  );
}

