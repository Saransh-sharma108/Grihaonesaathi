import React from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowLeftRight, Building2, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function RoleSwitcher({ className = '' }) {
  const { t } = useTranslation();
  const { user, activeRole, roles, switchRole } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const isRenter = activeRole === 'RENTER';
  const targetRole = isRenter ? 'LANDLORD' : 'RENTER';
  if (!roles.includes(targetRole)) return null;
  const activeRoleLabel = isRenter ? t('auth.renterRole').split('(')[0].trim() : t('auth.landlordRole').split('(')[0].trim();
  const targetRoleLabel = targetRole === 'RENTER' ? t('auth.renterRole').split('(')[0].trim() : t('auth.landlordRole').split('(')[0].trim();

  const handleSwitch = async () => {
    try {
      await switchRole(targetRole);
      if (targetRole === 'LANDLORD') {
        navigate('/landlord/dashboard');
      } else {
        navigate('/renter/dashboard');
      }
    } catch (err) {
      console.error('Role switch failed:', err);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-forest/10 text-forest border border-forest/25 hover:bg-forest/15 hover:border-forest/40 shadow-xs focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-1 transition-all duration-150 min-h-[38px] cursor-pointer ${className}`}
      title={t('nav.switchTo', { role: targetRoleLabel })}
      aria-label={t('nav.switchTo', { role: targetRoleLabel })}
    >
      {isRenter ? (
        <User className="w-3.5 h-3.5 text-forest shrink-0" />
      ) : (
        <Building2 className="w-3.5 h-3.5 text-forest shrink-0" />
      )}
      <span className="tracking-wide text-graphite">
        {t('nav.roleLabel')}: <strong className="font-bold text-forest underline underline-offset-2">{activeRoleLabel}</strong>
      </span>
      <ArrowLeftRight className="w-3 h-3 text-forest/80 shrink-0 hidden sm:inline" />
      <span className="text-[11px] text-muted hidden sm:inline">
        {t('nav.switchTo', { role: targetRoleLabel })}
      </span>
    </button>
  );
}

export default RoleSwitcher;
