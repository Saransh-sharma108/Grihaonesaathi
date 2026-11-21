import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import LanguageSwitcher from './LanguageSwitcher';
import RoleSwitcher from './RoleSwitcher';
import {
  Home,
  Search,
  MapPin,
  PlusCircle,
  HelpCircle,
  Heart,
  MessageSquare,
  ShieldCheck,
  Scale,
  FileText,
  LogOut,
  Menu,
  X,
  Building2,
  LayoutDashboard,
  ShieldAlert,
  Sparkles
} from 'lucide-react';

export function Header() {
  const { t } = useTranslation();
  const { user, isAuthenticated, activeRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isLandlord = isAuthenticated && activeRole === 'LANDLORD';
  const isAdmin = isAuthenticated && user?.roles?.includes('ADMIN');

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  // Primary top links (Maximum 5 items to keep clean elegance)
  const primaryLinks = [
    { label: t('nav.home', 'Home'), path: '/', icon: Home },
    { label: t('nav.findProperty', 'Find Property'), path: '/search', icon: Search },
    { label: t('nav.mapSearch', 'Map Search'), path: '/map', icon: MapPin },
    { 
      label: isLandlord ? t('nav.dashboard', 'Dashboard') : t('nav.listProperty', 'List Property'), 
      path: isLandlord ? '/landlord/dashboard' : (isAuthenticated ? '/landlord/create-listing' : '/auth?mode=register&role=LANDLORD'), 
      icon: isLandlord ? LayoutDashboard : PlusCircle 
    },
    { label: t('nav.help', 'Help'), path: '/help', icon: HelpCircle },
  ];

  // Secondary role-specific drawer/quick links
  const renterSubLinks = [
    { label: t('nav.saved', 'Saved Properties'), path: '/renter/saved', icon: Heart },
    { label: t('nav.negotiations', 'Negotiations'), path: '/renter/negotiations', icon: Scale },
    { label: t('nav.deals', 'My Deals'), path: '/renter/deals', icon: FileText },
    { label: t('nav.verification', 'Police Verification'), path: '/renter/verification', icon: ShieldCheck },
    { label: t('nav.messages', 'Messages'), path: '/messages', icon: MessageSquare },
  ];

  const landlordSubLinks = [
    { label: t('nav.myProperties', 'My Listings'), path: '/landlord/my-properties', icon: Building2 },
    { label: t('nav.createListing', 'Add New Listing'), path: '/landlord/create-listing', icon: PlusCircle },
    { label: t('nav.negotiations', 'Negotiations & Offers'), path: '/landlord/negotiations', icon: Scale },
    { label: t('nav.deals', 'Rental Deals'), path: '/landlord/deals', icon: FileText },
    { label: t('nav.verification', 'Tenant Verification'), path: '/landlord/verification', icon: ShieldCheck },
    { label: t('nav.messages', 'Messages'), path: '/messages', icon: MessageSquare },
  ];

  return (
    <>
      {/* Skip to Content for WCAG Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-burgundy focus:text-white focus:rounded-heritage"
      >
        Skip to main content
      </a>

      <header 
        className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md transition-all duration-200 border-b ${
          scrolled 
            ? 'h-16 border-softstone-border shadow-card' 
            : 'h-20 border-softstone/60 shadow-subtle'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full">
            {/* Brand Logo with Arch Emblem */}
            <div className="flex items-center gap-3">
              <Link 
                to="/" 
                className="flex items-center gap-3 group focus-visible:ring-2 focus-visible:ring-burgundy rounded-lg p-1"
                aria-label="Griha Saathi Homepage"
              >
                {/* Handcrafted Architectural Arch Emblem */}
                <div className="w-10 h-10 rounded-heritage bg-burgundy flex items-center justify-center text-ivory shadow-sm group-hover:bg-burgundy-dark transition-colors">
                  <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 21h18" stroke="#B39562" strokeWidth="2" />
                    <path d="M5 21V11a7 7 0 0 1 14 0v10" stroke="#F5F0E7" strokeWidth="1.8" />
                    <path d="M9 21V13a3 3 0 0 1 6 0v8" stroke="#B39562" strokeWidth="1.6" />
                    <circle cx="12" cy="7" r="1.2" fill="#B39562" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="font-serif font-bold text-lg sm:text-xl tracking-wider text-walnut leading-none">
                    GRIHA SAATHI
                  </span>
                  <span className="text-[10px] font-semibold text-brass-text tracking-widest mt-0.5 uppercase">
                    गृह साथी • RENTAL ECOSYSTEM
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation — Max 5 Items */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main Navigation">
              {primaryLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-heritage text-sm font-medium transition-colors min-h-[44px] ${
                      isActive
                        ? 'text-burgundy font-semibold'
                        : 'text-charcoal hover:text-burgundy hover:bg-ivory'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-burgundy' : 'text-charcoal-muted'}`} />
                    <span>{link.label}</span>
                    {/* Antique Brass Underline for Active Item */}
                    {isActive && (
                      <span className="absolute bottom-1 left-3.5 right-3.5 h-[2px] bg-brass rounded-full" />
                    )}
                  </Link>
                );
              })}

              {/* Dedicated Messages Shortcut with Active Ping */}
              {isAuthenticated && (
                <Link
                  to="/messages"
                  className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-heritage text-sm font-medium transition-colors min-h-[44px] ${
                    location.pathname === '/messages' 
                      ? 'text-burgundy font-semibold' 
                      : 'text-charcoal hover:text-burgundy hover:bg-ivory'
                  }`}
                  title="Messages & Offers"
                >
                  <MessageSquare className="w-4 h-4 text-charcoal-muted" />
                  <span>Messages</span>
                </Link>
              )}

              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-heritage text-xs font-semibold text-semantic-danger bg-semantic-danger-bg hover:opacity-90 transition-colors min-h-[44px]"
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>Admin</span>
                </Link>
              )}
            </nav>

            {/* Desktop Controls (Role Switcher, Language Switcher, Profile/Auth) */}
            <div className="hidden lg:flex items-center gap-3">
              <RoleSwitcher />
              <LanguageSwitcher />

              {isAuthenticated ? (
                <div className="flex items-center gap-2 pl-2 border-l border-softstone-border">
                  <Link
                    to={isLandlord ? '/landlord/dashboard' : '/renter/dashboard'}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-heritage text-sm font-medium text-walnut hover:bg-ivory min-h-[44px] transition-colors"
                    title={user.fullName}
                  >
                    <div className="w-8 h-8 rounded-full bg-burgundy text-ivory flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                      {user.fullName ? user.fullName[0] : 'U'}
                    </div>
                    <span className="max-w-[110px] truncate">{user.fullName.split(' ')[0]}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-charcoal-muted hover:text-semantic-danger hover:bg-semantic-danger-bg rounded-heritage transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                    title="Log out"
                    aria-label="Log out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/auth" className="btn-secondary text-sm !min-h-[40px] !py-2">
                    Sign In
                  </Link>
                  <Link to="/auth?mode=register" className="btn-primary text-sm !min-h-[40px] !py-2">
                    Get Started
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Controls (Menu Toggle & Language Switcher) */}
            <div className="flex lg:hidden items-center gap-2">
              <LanguageSwitcher />
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-heritage text-walnut hover:bg-ivory transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center border border-softstone"
                aria-label="Toggle navigation menu"
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Full Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-softstone-border bg-white px-4 pt-4 pb-8 space-y-4 shadow-elevated max-h-[85vh] overflow-y-auto">
            {isAuthenticated && (
              <div className="p-3 bg-ivory rounded-heritage flex items-center justify-between border border-softstone">
                <div>
                  <p className="text-xs text-charcoal-muted">Signed in as</p>
                  <p className="text-sm font-bold text-walnut">{user.fullName}</p>
                </div>
                <RoleSwitcher />
              </div>
            )}

            {/* Primary Nav Links */}
            <div className="space-y-1">
              <p className="text-[11px] font-bold text-brass-text uppercase tracking-wider px-3 mb-1">Navigation</p>
              {primaryLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-heritage text-sm font-medium min-h-[44px] ${
                      isActive 
                        ? 'bg-burgundy/10 text-burgundy font-semibold border-l-2 border-brass' 
                        : 'text-charcoal hover:bg-ivory'
                    }`}
                  >
                    <Icon className="w-5 h-5 text-burgundy" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Role Specific Workspace Links */}
            {isAuthenticated && (
              <div className="space-y-1 pt-2 border-t border-softstone">
                <p className="text-[11px] font-bold text-brass-text uppercase tracking-wider px-3 mb-1">
                  {isLandlord ? 'Landlord Workspace' : 'Renter Workspace'}
                </p>
                {(isLandlord ? landlordSubLinks : renterSubLinks).map((link) => {
                  const Icon = link.icon;
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-heritage text-sm font-medium min-h-[44px] ${
                        isActive 
                          ? 'bg-burgundy/10 text-burgundy font-semibold' 
                          : 'text-charcoal hover:bg-ivory'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-olive" />
                      <span>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* Auth Actions in Mobile */}
            <div className="pt-3 border-t border-softstone-border space-y-2">
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-heritage text-sm font-medium text-semantic-danger bg-semantic-danger-bg hover:opacity-90 min-h-[44px]"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/auth"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-secondary w-full text-center text-sm"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/auth?mode=register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="btn-primary w-full text-center text-sm"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export default Header;
