import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import {
  Bell,
  MessageSquare,
  Scale,
  ShieldCheck,
  ChevronRight,
  Sparkles,
  CheckCheck
} from 'lucide-react';

export function NotificationPanel() {
  const { t } = useTranslation();
  const { isAuthenticated, activeRole } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [pendingOffers, setPendingOffers] = useState(0);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef(null);

  // Poll for real activity when authenticated
  useEffect(() => {
    if (!isAuthenticated) return;

    let isMounted = true;

    async function checkNotifications() {
      try {
        // 1. Check unread messages in conversations
        const convRes = await api.getConversations();
        if (convRes.success && convRes.data) {
          const unread = convRes.data.reduce((acc, conv) => acc + (conv.unreadCount || 0), 0);
          if (isMounted) setUnreadMessages(unread);
        }

        // 2. Check pending negotiations
        const negRes = await api.getUserNegotiations(activeRole);
        if (negRes.success && negRes.data) {
          // Count offers where status is OPEN or active turn
          const pending = negRes.data.filter((n) => n.status === 'OPEN' || n.status === 'COUNTERED').length;
          if (isMounted) setPendingOffers(pending);
        }
      } catch (err) {
        // Silently tolerate network/auth transitions
      }
    }

    checkNotifications();
    const interval = setInterval(checkNotifications, 15000); // 15s gentle polling
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isAuthenticated, activeRole]);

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

  if (!isAuthenticated) return null;

  const totalAlerts = unreadMessages + pendingOffers;

  return (
    <div className="relative inline-flex items-center" ref={containerRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-full border border-sand bg-white hover:border-forest/40 hover:bg-ivory text-graphite transition-all cursor-pointer shadow-subtle min-w-[38px] min-h-[38px] flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="Activity Notifications"
      >
        <Bell className="w-4 h-4 text-forest" />
        {totalAlerts > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-terracotta text-[10px] font-bold text-white shadow-xs animate-pulse">
            {totalAlerts > 9 ? '9+' : totalAlerts}
          </span>
        )}
      </button>

      {/* Notifications Popover */}
      {isOpen && (
        <div
          className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white rounded-heritage-xl border border-sand shadow-elevated p-3 z-50 animate-in fade-in slide-in-from-top-1.5 duration-150"
          role="region"
          aria-label="Recent activity notices"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-sand px-1">
            <div className="flex items-center gap-1.5">
              <span className="font-serif font-bold text-sm text-walnut">{t('nav.notifications')}</span>
              {totalAlerts > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-forest/10 text-forest">
                  {totalAlerts}
                </span>
              )}
            </div>
            <button
              onClick={() => {
                setUnreadMessages(0);
                setPendingOffers(0);
              }}
              className="text-[11px] text-muted hover:text-forest transition-colors cursor-pointer flex items-center gap-1"
            >
              <CheckCheck className="w-3 h-3 text-brass" />
              <span>{t('common.confirm')}</span>
            </button>
          </div>

          {/* Activity Items */}
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {/* Unread Messages */}
            {unreadMessages > 0 && (
              <div
                onClick={() => {
                  setIsOpen(false);
                  navigate('/messages');
                }}
                className="flex items-center justify-between p-2.5 rounded-heritage bg-forest/5 border border-forest/20 hover:bg-forest/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-forest text-white flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-walnut block">{t('nav.unreadMessages')}</span>
                    <span className="text-[11px] text-muted">
                      {unreadMessages} {t('nav.messages')}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-forest shrink-0" />
              </div>
            )}

            {/* Pending Counteroffers */}
            {pendingOffers > 0 && (
              <div
                onClick={() => {
                  setIsOpen(false);
                  navigate(activeRole === 'LANDLORD' ? '/landlord/negotiations' : '/renter/negotiations');
                }}
                className="flex items-center justify-between p-2.5 rounded-heritage bg-brass/10 border border-brass/30 hover:bg-brass/20 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-brass text-white flex items-center justify-center shrink-0">
                    <Scale className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-xs text-walnut block">{t('nav.pendingOffers')}</span>
                    <span className="text-[11px] text-muted">
                      {pendingOffers} {t('nav.negotiations')}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-brass-text shrink-0" />
              </div>
            )}

            {/* Police Verification Tracker */}
            <div
              onClick={() => {
                setIsOpen(false);
                navigate(activeRole === 'LANDLORD' ? '/landlord/verification' : '/renter/verification');
              }}
              className="flex items-center justify-between p-2.5 rounded-heritage bg-ivory border border-sand hover:border-forest/30 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-forest/15 text-forest flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-semibold text-xs text-walnut block">{t('verification.title')}</span>
                  <span className="text-[11px] text-muted">{t('brand.dpdpCompliant')}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-muted shrink-0" />
            </div>

            {/* Empty State when no pending alerts */}
            {totalAlerts === 0 && (
              <div className="text-center py-6 px-3">
                <div className="w-9 h-9 rounded-full bg-forest/10 text-forest mx-auto flex items-center justify-center mb-2">
                  <Sparkles className="w-4 h-4 text-brass" />
                </div>
                <p className="font-serif font-bold text-xs text-walnut">{t('nav.noNotifications')}</p>
              </div>
            )}
          </div>

          {/* Footer Link */}
          <div className="pt-2 mt-2 border-t border-sand text-center">
            <Link
              to="/messages"
              onClick={() => setIsOpen(false)}
              className="text-[11px] font-bold text-forest hover:text-forest-deep transition-colors inline-flex items-center gap-1"
            >
              <span>{t('nav.messages')}</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationPanel;

