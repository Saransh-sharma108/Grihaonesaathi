import React from 'react';

/**
 * JharokhaFrame — Clean Architectural Window Framing
 * In accordance with the streamlined UI/UX guidelines:
 * Provides crisp, modern framing with subtle arch curves and high-contrast badges without decorative bracket noise.
 */
export default function JharokhaFrame({
  variant = 'hero',
  className = '',
  imageSrc,
  imageAlt = 'Indian Residential Architecture',
  children,
  badgeText,
  badgeIcon: BadgeIcon,
}) {
  return (
    <div className={`relative mx-auto max-w-md lg:max-w-none ${className}`}>
      {/* Clean Modern Image Frame */}
      <div className={`relative rounded-t-[32px] sm:rounded-t-[44px] rounded-b-xl overflow-hidden border border-softstone-border bg-white shadow-card z-10 ${
        variant === 'hero' ? 'aspect-[4/5]' : 'aspect-[16/10]'
      }`}>
        {imageSrc && (
          <img
            src={imageSrc}
            alt={imageAlt}
            className="w-full h-full object-cover"
            loading="eager"
          />
        )}

        {/* Subtle Ambient Bottom Gradient for Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-walnut/70 via-transparent to-transparent pointer-events-none" />

        {/* Children Slot */}
        {children}

        {/* Floating Trust Card */}
        {badgeText && (
          <div className="absolute bottom-4 left-4 right-4 p-3 rounded-heritage bg-white/95 backdrop-blur-sm border border-softstone-border shadow-card">
            <div className="flex items-center gap-3">
              {BadgeIcon && (
                <div className="w-8 h-8 rounded-full bg-olive/15 text-olive flex items-center justify-center shrink-0">
                  <BadgeIcon className="w-4 h-4" />
                </div>
              )}
              <div>
                <p className="text-xs font-bold text-walnut">{badgeText}</p>
                <p className="text-[10px] text-charcoal-muted">Verified &amp; DPDP Act 2023 Protected</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

