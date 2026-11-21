import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { ArrowLeftRight, UserCheck, Building } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function RoleSwitcher() {
  const { user, activeRole, switchRole } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const targetRole = activeRole === 'RENTER' ? 'LANDLORD' : 'RENTER';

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
      onClick={handleSwitch}
      className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald/10 text-forest border border-emerald/30 hover:bg-emerald/20 transition-all min-h-[44px]"
      title={`Switch workspace to ${targetRole}`}
    >
      <ArrowLeftRight className="w-3.5 h-3.5 text-emerald" />
      <span>Mode: <strong className="text-forest underline underline-offset-2">{activeRole}</strong></span>
      <span className="text-charcoal-muted hidden sm:inline">→ Switch to {targetRole}</span>
    </button>
  );
}

export default RoleSwitcher;

