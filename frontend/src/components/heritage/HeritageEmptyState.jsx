import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

/**
 * HeritageEmptyState — Clean Action-Oriented Empty State
 */
export default function HeritageEmptyState({
  title = 'No Items Found',
  description = 'There are no active records in this section yet.',
  actionText = null,
  actionLink = null,
  onAction = null,
  icon: Icon = Home,
  className = '',
}) {
  return (
    <div
      className={`relative rounded-heritage-lg border border-softstone-border bg-white p-8 sm:p-12 text-center max-w-lg mx-auto shadow-subtle ${className}`}
    >
      <div className="w-14 h-14 rounded-heritage bg-ivory border border-softstone mx-auto flex items-center justify-center text-burgundy shadow-subtle mb-4">
        <Icon className="w-7 h-7 text-burgundy" />
      </div>

      <h3 className="font-serif text-xl font-bold text-walnut mb-2">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed max-w-md mx-auto mb-6">
        {description}
      </p>

      {/* Action Button */}
      {actionText && actionLink && (
        <Link to={actionLink} className="btn-primary inline-flex text-xs sm:text-sm">
          <span>{actionText}</span>
        </Link>
      )}

      {actionText && onAction && !actionLink && (
        <button
          type="button"
          onClick={onAction}
          className="btn-primary inline-flex text-xs sm:text-sm"
        >
          <span>{actionText}</span>
        </button>
      )}
    </div>
  );
}

