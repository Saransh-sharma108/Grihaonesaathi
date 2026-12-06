import React from 'react';

/**
 * OrnamentDivider — Clean Minimal 1px Section Divider Rule
 * In accordance with the streamlined UI/UX guidelines:
 * Replaces ornamental diamond/lotus graphics with a subtle, professional 1px boundary rule.
 */
export default function OrnamentDivider({
  className = '',
  text = null,
}) {
  if (text) {
    return (
      <div className={`relative flex items-center justify-center my-8 ${className}`} role="separator">
        <div className="flex-1 h-[1px] bg-softstone-border" />
        <span className="mx-4 text-xs font-semibold uppercase tracking-wider text-charcoal-muted">
          {text}
        </span>
        <div className="flex-1 h-[1px] bg-softstone-border" />
      </div>
    );
  }

  return (
    <div className={`my-8 border-t border-softstone-border ${className}`} role="separator" />
  );
}

