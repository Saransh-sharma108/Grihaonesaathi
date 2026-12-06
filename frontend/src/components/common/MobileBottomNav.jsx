import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { Home, Search, MapPin, MessageSquare, LayoutDashboard, User } from 'lucide-react';

export function MobileBottomNav() {
  const { t } = useTranslation();
  const location = useLocation();
  const { isAuthenticated, activeRole } = useAuth();

  const isLandlord = isAuthenticated && activeRole === 'LANDLORD';
  const accountPath = isAuthenticated
    ? (isLandlord ? '/landlord/dashboard' : '/renter/dashboard')
    : '/get-started#account-selection';

  const navItems = [
    { label: t('nav.home'), path: '/', icon: Home, exact: true },
    { label: t('hero.searchButton'), path: '/search', icon: Search },
    { label: t('nav.mapSearch'), path: '/map', icon: MapPin },
    { label: t('nav.messages'), path: '/messages', icon: MessageSquare, requiresAuth: true },
    { label: isAuthenticated ? t('nav.dashboard') : t('nav.account'), path: accountPath, icon: isAuthenticated ? LayoutDashboard : User },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-sand shadow-elevated safe-bottom"
    >
      <div className="grid grid-cols-5 h-16 items-center px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? location.pathname === item.path
            : location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.label}
              to={item.path}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors py-1 ${
                isActive
                  ? 'text-forest font-semibold'
                  : 'text-muted hover:text-forest'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'text-forest stroke-[2.2]' : 'text-muted stroke-[1.8]'}`} />
                {isActive && (
                  <span className="absolute -top-1 -right-1 w-1.5 h-1.5 bg-brass rounded-full" />
                )}
              </div>
              <span className="text-[10px] mt-1 tracking-tight leading-none truncate max-w-[56px]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default MobileBottomNav;
