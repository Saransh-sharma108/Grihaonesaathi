import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import {
  User,
  LayoutDashboard,
  Building2,
  PlusCircle,
  Scale,
  FileText,
  ShieldCheck,
  MessageSquare,
  ShieldAlert,
  LogOut,
  ChevronDown,
  ChevronRight,
  Sparkles,
  ArrowRightLeft
} from 'lucide-react';

export function AccountMenu() {
  const { t } = useTranslation();
  const { user, isAuthenticated, activeRole, switchRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const containerRef = useRef(null);

  // Close on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Click outside to dismiss
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Escape key to dismiss
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleLogout = async () => {
    await logout();
    setIsOpen(false);
    navigate('/');
  };

  const handleQuickRoleSwitch = async (targetRole) => {
    if (targetRole === activeRole || switching) return;
    setSwitching(true);
    try {
      await switchRole(targetRole);
      setIsOpen(false);
      if (targetRole === 'LANDLORD') {
        navigate('/landlord/dashboard');
      } else {
        navigate('/renter/dashboard');
      }
    } catch (err) {
      console.error('Failed to switch role in command bar:', err);
    } finally {
      setSwitching(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center">
        <Link
          to="/get-started#account-selection"
          className="btn-primary text-xs !py-2 !px-4 !min-h-[38px] shadow-subtle hover:shadow-card cursor-pointer"
        >
          <span>{t('auth.getStarted', 'Get Started')}</span>
        </Link>
      </div>
    );
  }

  const isLandlord = activeRole === 'LANDLORD';
  const isAdmin = user?.roles?.includes('ADMIN');

  const renterWorkspaceLinks = [
    { label: t('nav.dashboard'), path: '/renter/dashboard', icon: LayoutDashboard },
    { label: t('nav.saved'), path: '/renter/saved', icon: Sparkles },
    { label: t('nav.negotiations'), path: '/renter/negotiations', icon: Scale },
    { label: t('nav.deals'), path: '/renter/deals', icon: FileText },
    { label: t('nav.verification'), path: '/renter/verification', icon: ShieldCheck },
    { label: t('nav.messages'), path: '/messages', icon: MessageSquare },
  ];

  const landlordWorkspaceLinks = [
    { label: t('landlord.dashboardTitle'), path: '/landlord/dashboard', icon: LayoutDashboard },
    { label: t('nav.myProperties'), path: '/landlord/my-properties', icon: Building2 },
    { label: t('nav.listProperty'), path: '/landlord/create-listing', icon: PlusCircle },
    { label: t('nav.negotiations'), path: '/landlord/negotiations', icon: Scale },
    { label: t('nav.deals'), path: '/landlord/deals', icon: FileText },
    { label: t('nav.verification'), path: '/landlord/verification', icon: ShieldCheck },
    { label: t('nav.messages'), path: '/messages', icon: MessageSquare },
  ];

  const currentLinks = isLandlord ? landlordWorkspaceLinks : renterWorkspaceLinks;

  return (
    <div className="relative inline-flex items-center" ref={containerRef}>
      {/* User Account Trigger Pill */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1 pl-2.5 rounded-full border border-sand bg-white hover:border-forest/40 hover:bg-ivory transition-all cursor-pointer shadow-subtle min-h-[38px] outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="User Account Menu"
      >
        <div className="flex flex-col text-right hidden md:block">
          <span className="text-xs font-bold text-walnut line-clamp-1 max-w-[110px]">
            {user?.fullName || user?.name || user?.email?.split('@')[0]}
          </span>
          <span className="text-[10px] text-brass-text uppercase font-bold tracking-wider">
            {activeRole === 'ADMIN'
              ? t('nav.admin')
              : activeRole === 'LANDLORD'
              ? t('auth.landlordRole').split('(')[0].trim()
              : t('auth.renterRole').split('(')[0].trim()}
          </span>
        </div>

        {/* User Initial Avatar in Sovereign Heritage Ring */}
        <div className="w-8 h-8 rounded-full bg-forest text-white flex items-center justify-center font-bold text-xs shadow-xs ring-2 ring-sand shrink-0">
          {(user?.fullName || user?.name) ? (user.fullName || user.name)[0].toUpperCase() : 'U'}
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-muted transition-transform duration-200 hidden sm:block ${
            isOpen ? 'rotate-180 text-forest' : ''
          }`}
        />
      </button>

      {/* Account Command Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-72 bg-white rounded-heritage-xl border border-sand shadow-elevated p-2.5 z-50 animate-in fade-in slide-in-from-top-1.5 duration-150"
          role="menu"
          aria-orientation="vertical"
        >
          {/* User Profile Card */}
          <div className="p-3 border-b border-sand bg-ivory/60 rounded-heritage mb-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-forest text-white flex items-center justify-center font-serif font-bold text-sm shadow-xs shrink-0">
                {(user?.fullName || user?.name) ? (user.fullName || user.name)[0].toUpperCase() : 'U'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-walnut truncate">{user?.fullName || user?.name}</p>
                <p className="text-[11px] text-muted truncate">{user?.email}</p>
              </div>
            </div>

            {/* Quick In-Menu Role Switcher */}
            {user?.roles?.length > 1 && <div className="mt-3 pt-2.5 border-t border-sand/60">
              <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block mb-1.5">
                {t('nav.switchRole')}
              </span>
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-heritage bg-white border border-sand">
                {user.roles.includes('RENTER') && (
                  <button
                    type="button"
                    onClick={() => handleQuickRoleSwitch('RENTER')}
                    disabled={switching}
                    className={`py-1 px-2 rounded text-[11px] font-bold transition-all cursor-pointer ${
                      activeRole === 'RENTER'
                        ? 'bg-forest text-white shadow-xs'
                        : 'text-graphite hover:text-forest'
                    }`}
                  >
                    {t('auth.renterRole').split('(')[0].trim()}
                  </button>
                )}
                {user.roles.includes('LANDLORD') && (
                  <button
                    type="button"
                    onClick={() => handleQuickRoleSwitch('LANDLORD')}
                    disabled={switching}
                    className={`py-1 px-2 rounded text-[11px] font-bold transition-all cursor-pointer ${
                      activeRole === 'LANDLORD'
                        ? 'bg-forest text-white shadow-xs'
                        : 'text-graphite hover:text-forest'
                    }`}
                  >
                    {t('auth.landlordRole').split('(')[0].trim()}
                  </button>
                )}
              </div>
            </div>}
          </div>

          {/* Workspace Links */}
          <div className="py-1 space-y-0.5">
            <span className="text-[10px] font-bold text-muted uppercase tracking-wider px-2 block mb-1">
              {t('nav.workspace')}
            </span>
            {currentLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-heritage text-xs text-graphite hover:bg-ivory hover:text-forest transition-colors group"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5 text-forest group-hover:scale-105 transition-transform" />
                    <span className="font-medium">{item.label}</span>
                  </span>
                  <ChevronRight className="w-3 h-3 text-sand-dark group-hover:translate-x-0.5 transition-transform" />
                </Link>
              );
            })}

            <Link
                to="/account/security"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-heritage text-xs text-graphite hover:bg-ivory hover:text-forest transition-colors group"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-forest" />
                  <span className="font-medium">{t('nav.accountSecurity', 'Account security')}</span>
                </span>
                <ChevronRight className="w-3 h-3 text-sand-dark" />
              </Link>

            {/* Admin Portal Shortcut if permitted */}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-between px-2.5 py-1.5 rounded-heritage text-xs text-terracotta hover:bg-terracotta/10 font-bold transition-colors mt-1"
              >
                <span className="flex items-center gap-2">
                  <ShieldAlert className="w-3.5 h-3.5 text-terracotta" />
                  <span>{t('nav.admin')}</span>
                </span>
                <ChevronRight className="w-3 h-3 text-terracotta" />
              </Link>
            )}
          </div>

          {/* Logout Action */}
          <div className="pt-1.5 mt-1.5 border-t border-sand">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-heritage text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('nav.logout')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AccountMenu;

