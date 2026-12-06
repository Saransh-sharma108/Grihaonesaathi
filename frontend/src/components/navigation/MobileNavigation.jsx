import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import BrandLockup from '../common/BrandLockup';
import RoleSwitcher from '../common/RoleSwitcher';
import LanguageSwitcher from '../common/LanguageSwitcher';
import { translateCategory } from '../../i18n/propertyTranslator';
import {
  X,
  Search,
  Home,
  MapPin,
  PlusCircle,
  HelpCircle,
  Building2,
  Sparkles,
  Scale,
  FileText,
  ShieldCheck,
  MessageSquare,
  LayoutDashboard,
  ShieldAlert,
  LogOut,
  ChevronDown,
  ChevronRight,
  Compass,
  LocateFixed,
  Tag
} from 'lucide-react';

const CATEGORIES = [
  { id: 'APARTMENT', name: 'Apartments' },
  { id: 'INDEPENDENT_HOUSE', name: 'Independent Houses' },
  { id: 'PG', name: 'PG Accommodations' },
  { id: 'ROOM', name: 'Private Rooms' },
  { id: 'STUDIO', name: 'Studio Flats' },
];

export function MobileNavigation({ isOpen, onClose, onOpenSearch }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, activeRole, logout } = useAuth();

  const [expandedSection, setExpandedSection] = useState(null);

  // Close drawer on route change
  useEffect(() => {
    onClose();
  }, [location.pathname]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Escape key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isLandlord = activeRole === 'LANDLORD';
  const isAdmin = user?.roles?.includes('ADMIN');

  const handleLogout = async () => {
    await logout();
    onClose();
    navigate('/');
  };

  const toggleSection = (name) => {
    setExpandedSection((prev) => (prev === name ? null : name));
  };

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

  const currentWorkspaceLinks = isLandlord ? landlordWorkspaceLinks : renterWorkspaceLinks;

  return (
    <div className="fixed inset-0 z-50 lg:hidden animate-fade-in" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-deepGreen/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-out Drawer */}
      <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-modal flex flex-col border-l border-sand">
        {/* Drawer Header */}
        <div className="p-4 border-b border-sand flex items-center justify-between bg-ivory">
          <BrandLockup onClick={onClose} />
          <button
            onClick={onClose}
            className="p-2 rounded-heritage text-muted hover:text-walnut hover:bg-sand/40 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Close Navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Quick Command Search Trigger Button */}
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onOpenSearch) onOpenSearch();
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-heritage bg-ivory border border-sand hover:border-forest/40 text-left transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-2 text-muted group-hover:text-forest">
              <Search className="w-4 h-4 text-forest" />
              <span className="text-xs font-medium text-graphite">{t('nav.searchPlaceholder')}</span>
            </div>
            <kbd className="px-1.5 py-0.5 rounded bg-white border border-sand text-[10px] font-mono text-muted">
              Ctrl+K
            </kbd>
          </button>

          {/* Operating Mode Role Switcher */}
          {isAuthenticated && (
            <div className="p-3 bg-ivory rounded-heritage border border-sand">
              <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block mb-2">
                {t('nav.switchRole')}
              </span>
              <RoleSwitcher className="w-full justify-between" />
            </div>
          )}

          {/* Primary Navigation Sections */}
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-muted uppercase tracking-wider px-2 block mb-1">
              {t('nav.exploreCatalog')}
            </span>

            {/* Home Link */}
            <Link
              to="/"
              className={`flex items-center justify-between px-3 py-2.5 rounded-heritage text-xs font-semibold transition-colors ${
                location.pathname === '/'
                  ? 'bg-forest/10 text-forest font-bold'
                  : 'text-graphite hover:bg-ivory hover:text-forest'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Home className="w-4 h-4 text-forest" />
                <span>{t('nav.home', 'Home')}</span>
              </span>
              {location.pathname === '/' && <span className="w-1.5 h-1.5 rounded-full bg-brass" />}
            </Link>

            {/* Find Property Collapsible */}
            <div>
              <div
                onClick={() => toggleSection('find')}
                className="flex items-center justify-between px-3 py-2.5 rounded-heritage text-xs font-semibold text-graphite hover:bg-ivory hover:text-forest transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Search className="w-4 h-4 text-forest" />
                  <span>{t('nav.findProperty', 'Find Property')}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-muted transition-transform ${
                    expandedSection === 'find' ? 'rotate-180 text-forest' : ''
                  }`}
                />
              </div>

              {expandedSection === 'find' && (
                <div className="pl-9 pr-2 py-1 space-y-1 animate-fade-in border-l-2 border-sand ml-4 my-1">
                  <Link
                    to="/search"
                    className="block py-1.5 text-xs font-semibold text-forest hover:underline"
                  >
                    {t('nav.browseAll')} →
                  </Link>
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/search?category=${cat.id}`}
                      className="block py-1 text-xs text-muted hover:text-forest"
                    >
                      {translateCategory(cat.id, lang)}
                    </Link>
                  ))}
                  {isAuthenticated && (
                    <Link
                      to="/renter/saved"
                      className="block py-1 text-xs font-medium text-brass-text hover:text-forest"
                    >
                      ★ {t('nav.saved')}
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Map Search Collapsible */}
            <div>
              <div
                onClick={() => toggleSection('map')}
                className="flex items-center justify-between px-3 py-2.5 rounded-heritage text-xs font-semibold text-graphite hover:bg-ivory hover:text-forest transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-forest" />
                  <span>{t('nav.mapSearch', 'Map Search')}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-muted transition-transform ${
                    expandedSection === 'map' ? 'rotate-180 text-forest' : ''
                  }`}
                />
              </div>

              {expandedSection === 'map' && (
                <div className="pl-9 pr-2 py-1 space-y-1 animate-fade-in border-l-2 border-sand ml-4 my-1">
                  <Link
                    to="/map"
                    className="block py-1.5 text-xs font-semibold text-forest hover:underline"
                  >
                    {t('map.title')} →
                  </Link>
                  <Link
                    to="/nearby"
                    className="block py-1 text-xs text-muted hover:text-forest"
                  >
                    {t('map.nearbyTitle')}
                  </Link>
                </div>
              )}
            </div>

            {/* List Property Link (Prominent) */}
            <Link
              to={isAuthenticated ? '/landlord/create-listing' : '/get-started#account-selection'}
              className="flex items-center justify-between px-3 py-2.5 rounded-heritage text-xs font-bold bg-forest/10 text-forest border border-forest/20 hover:bg-forest hover:text-white transition-all group my-1"
            >
              <span className="flex items-center gap-2.5">
                <PlusCircle className="w-4 h-4 text-brass group-hover:text-white transition-colors" />
                <span>{t('nav.listProperty', 'List Property (Free)')}</span>
              </span>
              <ChevronRight className="w-4 h-4 text-forest group-hover:text-white" />
            </Link>

            {/* Help Link */}
            <Link
              to="/help"
              className="flex items-center justify-between px-3 py-2.5 rounded-heritage text-xs font-semibold text-graphite hover:bg-ivory hover:text-forest transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <HelpCircle className="w-4 h-4 text-forest" />
                <span>{t('nav.help', 'Help & Knowledge')}</span>
              </span>
            </Link>
          </div>

          {/* Authenticated Workspace Section */}
          {isAuthenticated && (
            <div className="space-y-1 pt-3 border-t border-sand">
              <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider px-2 block mb-1">
                {t('nav.workspace')}
              </span>
              {currentWorkspaceLinks.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between px-3 py-2 rounded-heritage text-xs transition-colors ${
                      isActive
                        ? 'bg-forest/10 text-forest font-bold'
                        : 'text-graphite hover:bg-ivory hover:text-forest font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-3.5 h-3.5 text-forest" />
                      <span>{item.label}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-sand-dark" />
                  </Link>
                );
              })}

              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-heritage text-xs font-bold text-terracotta hover:bg-terracotta/10 transition-colors"
                >
                  <ShieldAlert className="w-3.5 h-3.5 text-terracotta" />
                  <span>{t('nav.admin')}</span>
                </Link>
              )}
            </div>
          )}

          {/* Language Preference Section */}
          <div className="pt-2 border-t border-sand flex items-center justify-between px-2">
            <span className="text-xs text-muted font-medium">{t('nav.interfaceLanguage')}:</span>
            <LanguageSwitcher />
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-sand bg-ivory space-y-3">
          {isAuthenticated ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 px-1 py-1">
                <div className="w-8 h-8 rounded-full bg-forest text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {(user?.fullName || user?.name) ? (user.fullName || user.name)[0].toUpperCase() : 'U'}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-bold text-walnut truncate">{user?.fullName || user?.name}</p>
                  <p className="text-[10px] text-muted truncate">{user?.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full btn-secondary text-xs !py-2 flex items-center justify-center gap-2 text-rose-700 border-rose-200 hover:bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('auth.logout', 'Sign Out')}</span>
              </button>
            </div>
          ) : (
            <div>
              <Link
                to="/get-started#account-selection"
                className="btn-primary block text-xs text-center !py-2.5 cursor-pointer shadow-subtle"
              >
                {t('auth.getStarted', 'Get Started')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MobileNavigation;

