import React from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, AlertCircle, Info, Sparkles } from 'lucide-react';

/**
 * HeritageBadge — WCAG AA Compliant Status Badges
 * Variants:
 * - 'verified': Forest Olive (#465747), genuine verification only
 * - 'brass': Subtle brass accent (#7A5E2E text)
 * - 'burgundy': Royal Burgundy accent
 * - 'success', 'warning', 'danger', 'info'
 */
export default function HeritageBadge({
  variant = 'burgundy',
  children,
  icon = null,
  size = 'md',
  className = '',
}) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[10px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  }[size] || 'px-2.5 py-1 text-xs';

  const variantMap = {
    verified: {
      style: 'bg-olive/10 text-olive border-olive/30',
      defaultIcon: ShieldCheck,
    },
    brass: {
      style: 'bg-brass/15 text-brass-text border-brass/40',
      defaultIcon: Sparkles,
    },
    burgundy: {
      style: 'bg-burgundy/10 text-burgundy border-burgundy/25',
      defaultIcon: null,
    },
    success: {
      style: 'bg-semantic-success-bg text-semantic-success border-semantic-success-border',
      defaultIcon: CheckCircle2,
    },
    warning: {
      style: 'bg-semantic-warning-bg text-semantic-warning border-semantic-warning-border',
      defaultIcon: AlertTriangle,
    },
    danger: {
      style: 'bg-semantic-danger-bg text-semantic-danger border-semantic-danger-border',
      defaultIcon: AlertCircle,
    },
    info: {
      style: 'bg-semantic-info-bg text-semantic-info border-semantic-info-border',
      defaultIcon: Info,
    },
  };

  const current = variantMap[variant] || variantMap.burgundy;
  const IconComponent = icon || current.defaultIcon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${sizeClasses} ${current.style} ${className}`}
    >
      {IconComponent && <IconComponent className="w-3.5 h-3.5 shrink-0" />}
      <span>{children}</span>
    </span>
  );
}

