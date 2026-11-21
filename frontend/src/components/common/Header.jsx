import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import LanguageSwitcher from './LanguageSwitcher';
import RoleSwitcher from './RoleSwitcher';
import {
  Building2,
  Search,
  MapPin,
  Heart,
  MessageSquare,
  ShieldCheck,
  Scale,
  FileText,
  User,
  LogOut,
  Menu,
  X,
  PlusCircle,
  LayoutDashboard,
  ShieldAlert,
} from 'lucide-react';

export function Header() {
  const { t } = useTranslation();
  const { user, isAuthenticated, activeRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLandlord = isAuthenticated && activeRole === 'LANDLORD';
  const isAdmin = isAuthenticated && user?.roles?.includes('ADMIN');

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const renterNavLinks = [
    { label: t('nav.findProperty'), path: '/search', icon: Search },
    { label: t('nav.mapSearch'), path: '/map', icon: MapPin },
    { label: t('nav.saved'), path: '/renter/saved', icon: Heart },
    { label: t('nav.negotiations'), path: '/renter/negotiations', icon: Scale },
    { label: t('nav.deals'), path: '/renter/deals', icon: FileText },
    { label: t('nav.verification'), path: '/renter/verification', icon: ShieldCheck },
    { label: t('nav.messages'), path: '/messages', icon: MessageSquare },
  ];

  const landlordNavLinks = [
    { label: t('nav.dashboard'), path: '/landlord/dashboard', icon: LayoutDashboard },
    { label: t('nav.listProperty'), path: '/landlord/create-listing', icon: PlusCircle },
    { label: t('nav.myProperties'), path: '/landlord/my-properties', icon: Building2 },
    { label: t('nav.negotiations'), path: '/landlord/negotiations', icon: Scale },
    { label: t('nav.deals'), path: '/landlord/deals', icon: FileText },
    { label: t('nav.verification'), path: '/landlord/verification', icon: ShieldCheck },
    { label: t('nav.messages'), path: '/messages', icon: MessageSquare },
  ];

  const activeLinks = isLandlord ? landlordNavLinks : renterNavLinks;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-softgrey-border/80 shadow-subtle">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-3 group focus-visible:ring-2 focus-visible:ring-emerald rounded-lg p-1">
              {/* Indian Heritage Jharokha / Arch Architectural Motif */}
              <div className="w-11 h-11 rounded-heritage bg-forest flex items-center justify-center text-gold shadow-md group-hover:bg-forest-light transition-colors">
                <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 21h18" />
                  <path d="M5 21V11a7 7 0 0 1 14 0v10" />
                  <path d="M9 21V13a3 3 0 0 1 6 0v8" />
                  <circle cx="12" cy="7" r="1" fill="#C6A66B" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-xl tracking-wide text-forest leading-none">
                  GRIHA SAATHI
                </span>
                <span className="text-[11px] font-medium text-charcoal-muted tracking-wider">
                  गृह साथी • RENTAL ECOSYSTEM
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5" aria-label="Main Navigation">
            {activeLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-heritage text-sm font-medium transition-colors min-h-[44px] ${
                    isActive
                      ? 'bg-emerald/10 text-forest font-semibold'
                      : 'text-charcoal hover:text-forest hover:bg-ivory'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-forest' : 'text-charcoal-muted'}`} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-heritage text-sm font-medium text-semantic-danger bg-semantic-danger-bg hover:bg-semantic-danger-bg/80 transition-colors min-h-[44px]"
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
              <div className="flex items-center gap-2 pl-2 border-l border-softgrey-border">
                <Link
                  to={isLandlord ? '/landlord/dashboard' : '/renter/dashboard'}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-heritage text-sm font-medium text-forest hover:bg-ivory min-h-[44px]"
                  title={user.fullName}
                >
                  <div className="w-8 h-8 rounded-full bg-forest text-gold flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                    {user.fullName ? user.fullName[0] : 'U'}
                  </div>
                  <span className="max-w-[120px] truncate">{user.fullName.split(' ')[0]}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-2 text-charcoal-muted hover:text-semantic-danger hover:bg-semantic-danger-bg/50 rounded-heritage transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/auth" className="btn-secondary text-sm">
                  Sign In
                </Link>
                <Link to="/auth?mode=register" className="btn-primary text-sm">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            <LanguageSwitcher />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-heritage text-forest hover:bg-ivory transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-softgrey-border bg-white px-4 pt-3 pb-6 space-y-3 shadow-elevated">
          {isAuthenticated && (
            <div className="py-2 px-3 bg-ivory rounded-heritage flex items-center justify-between">
              <div>
                <p className="text-xs text-charcoal-muted">Signed in as</p>
                <p className="text-sm font-semibold text-forest">{user.fullName}</p>
              </div>
              <RoleSwitcher />
            </div>
          )}

          <nav className="space-y-1">
            {activeLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-heritage text-sm font-medium min-h-[44px] ${
                    isActive ? 'bg-emerald/10 text-forest font-semibold' : 'text-charcoal hover:bg-ivory'
                  }`}
                >
                  <Icon className="w-5 h-5 text-emerald" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-3 rounded-heritage text-sm font-medium text-semantic-danger bg-semantic-danger-bg min-h-[44px]"
              >
                <ShieldAlert className="w-5 h-5" />
                <span>Admin Portal</span>
              </Link>
            )}
          </nav>

          <div className="pt-3 border-t border-softgrey-border space-y-2">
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
  );
}

export default Header;

