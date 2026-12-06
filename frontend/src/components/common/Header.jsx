import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import BrandLockup from './BrandLockup';
import CommandBar from '../navigation/CommandBar';
import GlobalSearchModal from '../navigation/GlobalSearchModal';
import NotificationPanel from '../navigation/NotificationPanel';
import AccountMenu from '../navigation/AccountMenu';
import MobileNavigation from '../navigation/MobileNavigation';
import LanguageSwitcher from './LanguageSwitcher';
import RoleSwitcher from './RoleSwitcher';
import { Search, Menu } from 'lucide-react';

/**
 * Header - GRIHA SAATHI COMMAND BAR
 *
 * Sovereign Heritage Modern Indian Architectural Luxury Navigation System.
 * Incorporates:
 * 1. Official Griha Saathi Logo linked to the homepage.
 * 2. Segmented Command Bar with Dropdowns and Prominent List Property Action.
 * 3. Global Command Search (Ctrl + K) with Real-Time Backend Integration.
 * 4. Unified Notification Activity Center for Real-Time Messages & Counteroffers.
 * 5. Architectural Account Management with Role Switching & Workspace Deep Links.
 * 6. Responsive Desktop, Tablet, and Touch-Engineered Mobile Drawer.
 */
export function Header() {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  const [scrolled, setScrolled] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Global Ctrl+K / Cmd+K keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Performance-optimized dynamic scroll listener
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrolled(window.scrollY > 15);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Accessible Skip Navigation Anchor */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-forest focus:text-white focus:rounded-heritage shadow-card focus:outline-none"
      >
        {t('brand.skipToContent', 'Skip to main content')}
      </a>

      {/* Main Sticky Architectural Command Header */}
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 ease-out border-b ${
          scrolled
            ? 'h-16 bg-white/96 backdrop-blur-md border-sand shadow-card'
            : 'h-20 bg-white/92 backdrop-blur-sm border-sand/70 shadow-subtle'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full gap-2 sm:gap-4">
            
            {/* ========================================================= */}
            {/* 1. LEFT SECTION: BRAND IDENTITY                           */}
            {/* ========================================================= */}
            <div className="flex items-center shrink-0">
              <BrandLockup />
            </div>

            {/* ========================================================= */}
            {/* 2. CENTRE SECTION: SEGMENTED COMMAND BAR                  */}
            {/* ========================================================= */}
            <CommandBar />

            {/* ========================================================= */}
            {/* 3. RIGHT SECTION: UTILITY & CONTROL PANEL                 */}
            {/* ========================================================= */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              
              {/* Global Command Search Trigger (Ctrl + K) */}
              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-ivory border border-sand hover:border-forest/40 text-muted hover:text-forest text-xs font-medium transition-all shadow-xs cursor-pointer"
                aria-label="Open Command Search (Ctrl + K)"
              >
                <Search className="w-3.5 h-3.5 text-forest" />
                <span className="text-graphite font-normal">{t('hero.searchButton', 'Search...')}</span>
                <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white border border-sand text-[10px] font-mono text-muted shadow-xs">
                  Ctrl K
                </kbd>
              </button>

              {/* Compact Search Trigger for Tablets / Mobile */}
              <button
                type="button"
                onClick={() => setSearchModalOpen(true)}
                className="xl:hidden p-2 rounded-full border border-sand bg-white hover:border-forest/40 hover:bg-ivory text-graphite transition-all cursor-pointer shadow-subtle min-w-[38px] min-h-[38px] flex items-center justify-center"
                aria-label="Search properties"
              >
                <Search className="w-4 h-4 text-forest" />
              </button>

              {/* Activity Notification Center (Authenticated) */}
              {isAuthenticated && <NotificationPanel />}

              {/* Operating Role Switcher (Tablet & Desktop) */}
              <div className="hidden md:block">
                <RoleSwitcher />
              </div>

              {/* Interface Language Switcher */}
              <div className="hidden sm:block">
                <LanguageSwitcher />
              </div>

              {/* Architectural Account Command Dropdown (or Guest Auth) */}
              <div className="hidden sm:block">
                <AccountMenu />
              </div>

              {/* Responsive Mobile Hamburger Drawer Trigger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-heritage text-walnut hover:text-forest hover:bg-sand/40 transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Open Navigation Drawer"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Global Command Search Dialogue Overlay (Ctrl + K) */}
      <GlobalSearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
      />

      {/* Full-Height Touch-Optimized Mobile Drawer */}
      <MobileNavigation
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onOpenSearch={() => setSearchModalOpen(true)}
      />
    </>
  );
}

export default Header;
