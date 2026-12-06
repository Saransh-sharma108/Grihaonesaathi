import React from 'react';

/**
 * ArchFrame — Clean Architectural Arch Mask for Category & Role Imagery
 * Variants:
 * - 'pointed': Subtle pointed arch curve
 * - 'scalloped': Cusped multi-foil arch curve
 * - 'round': Smooth semi-circular arch curve
 */
export default function ArchFrame({
  variant = 'pointed',
  border = true,
  className = '',
  aspectRatio = 'aspect-[4/3]',
  children,
  ...props
}) {
  const roundedClasses = {
    pointed: 'rounded-t-[32px] sm:rounded-t-[44px] rounded-b-lg',
    scalloped: 'rounded-t-[32px] sm:rounded-t-[44px] rounded-b-lg',
    round: 'rounded-t-[40px] sm:rounded-t-[56px] rounded-b-lg',
  }[variant] || 'rounded-t-[32px] rounded-b-lg';

  return (
    <div
      className={`relative overflow-hidden ${aspectRatio} ${roundedClasses} ${
        border ? 'border border-softstone-border' : ''
      } bg-ivory shadow-subtle ${className}`}
      {...props}
    >
      <div className="w-full h-full overflow-hidden">
        {children}
      </div>
    </div>
  );
}

