import React from 'react';

/**
 * BrassBorderCard — Clean Modern Container Card
 * In accordance with the streamlined UI/UX guidelines:
 * Replaces heavy corner bracket graphics with clean, refined 1px borders and soft shadows.
 */
export default function BrassBorderCard({
  children,
  className = '',
  highlight = 'none',
  onClick,
  ...props
}) {
  const highlightStyles = {
    none: 'border-softstone-border hover:border-softstone-dark',
    brass: 'border-softstone-border hover:border-burgundy/40 shadow-card',
    burgundy: 'border-burgundy/30 hover:border-burgundy shadow-card',
    olive: 'border-olive/30 hover:border-olive shadow-card',
  }[highlight] || 'border-softstone-border hover:border-softstone-dark';

  return (
    <div
      onClick={onClick}
      className={`relative bg-white rounded-heritage-lg p-5 sm:p-6 transition-all duration-200 shadow-subtle border ${highlightStyles} ${
        onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
      } ${className}`}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
}

