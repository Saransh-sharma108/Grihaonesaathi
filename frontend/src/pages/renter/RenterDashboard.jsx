import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { RenterDashboardBackground } from '../../components/architectural';
import {
  translateStateName,
  translateCategory,
  buildLocalizedPropertyHeadline,
} from '../../i18n/propertyTranslator';
import {
  Heart,
  Scale,
  FileCheck2,
  ShieldCheck,
  Search,
  MapPin,
  MessageSquare,
  ArrowRight,
  Sparkles,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

export function RenterDashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    savedCount: 0,
    negotiationsCount: 0,
    dealsCount: 0,
    verificationsCount: 0,
    enquiriesCount: 0,
    conversationsCount: 0,
    unreadMessagesCount: 0,
  });
  const [recentSaved, setRecentSaved] = useState([]);
  const [pendingOffers, setPendingOffers] = useState([]);
  const [inventorySummary, setInventorySummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [savedRes, negRes, dealsRes, verifRes, invRes, conversationsRes, connectionsRes] = await Promise.all([
        api.getSavedProperties(),
        api.getUserNegotiations('RENTER'),
        api.getUserDeals('RENTER'),
        api.getUserVerifications('RENTER'),
        api.getPropertyInventorySummary().catch(() => null),
        api.getConversations(),
        api.getUserConnections('RENTER'),
      ]);

      const savedList = savedRes?.data || [];
      const negList = negRes?.data || [];
      const conversations = conversationsRes?.data || [];
      const connections = connectionsRes?.data || [];
      if (invRes?.success) setInventorySummary(invRes.data);

      setRecentSaved(savedList.slice(0, 3));
      // Identify offers where action is pending
      const pending = negList.filter(n => n.status === 'PENDING' || n.status === 'COUNTEROFFER_RECEIVED');
      setPendingOffers(pending);

      setStats({
        savedCount: savedList.length,
        negotiationsCount: negList.length,
        dealsCount: dealsRes?.data?.length || 0,
        verificationsCount: verifRes?.data?.length || 0,
        enquiriesCount: connections.length,
        conversationsCount: conversations.length,
        unreadMessagesCount: conversations.reduce((count, conversation) => count + (conversation.unreadCount || 0), 0),
      });
    } catch (err) {
      console.error('Failed to load renter dashboard data:', err);
      setError(t('renter.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?locality=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  return (
    <div className="relative min-h-screen">
      <RenterDashboardBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header with Compact Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-sand">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-verified text-[11px]">{t('renter.workspaceBadge')}</span>
            <span className="text-xs text-brass-text font-semibold">{t('renter.hubTagline')}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">
            {t('renter.greeting', { name: user?.fullName?.split(' ')[0] || t('renter.seekerFallback') })}
          </h1>
        </div>

        {/* Compact Quick Search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
          <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-white rounded-heritage border border-sand shadow-subtle focus-within:border-forest">
            <Search className="w-4 h-4 text-forest shrink-0" />
            <input
              type="text"
              placeholder={t('renter.quickSearchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-graphite text-xs sm:text-sm outline-none"
            />
          </div>
          <button type="submit" className="btn-primary text-xs px-4 py-2 !min-h-[40px]">
            {t('renter.findBtn')}
          </button>
        </form>
      </div>

      {/* Error Retry Banner */}
      {error && (
        <div className="p-4 rounded-heritage bg-terracotta/10 border border-terracotta/30 flex items-center justify-between text-terracotta text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={loadDashboardData} className="inline-flex items-center gap-1 font-semibold underline">
            <RefreshCw className="w-3.5 h-3.5" /> {t('common.retry')}
          </button>
        </div>
      )}

      {/* 2. Dynamic Next Step Alert Card */}
      {!loading && pendingOffers.length > 0 && (
        <div className="p-4 sm:p-5 rounded-heritage-lg bg-white border-l-4 border-l-brass border border-sand shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brass/20 text-brass-text flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-walnut">
                {t('renter.pendingOffersTitle', { count: pendingOffers.length })}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {t('renter.pendingOffersDesc')}
              </p>
            </div>
          </div>
          <Link to="/renter/negotiations" className="btn-primary text-xs whitespace-nowrap self-start sm:self-auto">
            <span>{t('renter.reviewOffers')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 3. Summary Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/renter/saved"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('renter.savedHomes')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-terracotta">
              <Heart className="w-4 h-4 fill-current" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.savedCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('renter.compareFavorites')} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/renter/negotiations"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('renter.activeOffersLabel')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.negotiationsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('renter.manageNegotiations')} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/renter/deals"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('renter.rentalDeals')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.dealsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('renter.agreementDrafts')} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/renter/verification"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('renter.policeVerifications')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.verificationsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('renter.viewConsentDossier')} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/messages"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('nav.messages')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.conversationsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {stats.unreadMessagesCount} {t('nav.unreadMessages').toLowerCase()} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/messages"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('nav.incomingEnquiries')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.enquiriesCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('messages.inbox')} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>
      </div>

      {/* 4. Live Regional Rental Inventory (Directly from SQLite) */}
      {inventorySummary && (
        <div className="bg-white rounded-heritage-xl p-5 border border-sand shadow-subtle space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-lg font-bold text-walnut">
                {t('renter.liveInventoryTitle')}
              </h2>
              <p className="text-xs text-muted">
                {t('renter.liveInventorySubtitle', { count: inventorySummary.totalActive })}
              </p>
            </div>
            <Link to="/search" className="text-xs font-semibold text-forest hover:underline">
              {t('renter.browseAllHomes', { count: inventorySummary.totalActive })} &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {inventorySummary.targetStates?.map((st) => (
              <Link
                key={st.state}
                to={`/search?state=${encodeURIComponent(st.state)}`}
                className="p-3.5 rounded-heritage bg-ivory border border-sand hover:border-forest/40 transition-colors flex items-center justify-between"
              >
                <div>
                  <span className="text-xs font-bold text-walnut block">{translateStateName(st.state, lang)}</span>
                  <span className="text-[11px] text-muted">{t('renter.activeListingsLabel')}</span>
                </div>
                <span className="font-sans text-xl font-extrabold text-forest tabular-nums">{st.count}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* 5. Continue Where You Left Off */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-walnut">
            {t('renter.continueTitle')}
          </h2>
          <Link to="/search" className="text-xs font-semibold text-forest hover:underline">
            {t('renter.searchAllProperties')}
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-white rounded-heritage-lg border border-sand animate-pulse" />
            ))}
          </div>
        ) : recentSaved.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentSaved.map(p => (
              <Link
                key={p.id}
                to={`/properties/${p.id}`}
                className="bg-white p-4 rounded-heritage-lg border border-sand hover:border-brass/50 shadow-subtle flex gap-3 group"
              >
                <div className="w-20 h-20 rounded-heritage overflow-hidden bg-ivory shrink-0">
                  <img
                    src={p.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80'}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="flex flex-col justify-between overflow-hidden">
                  <div>
                    <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">
                      {translateCategory(p.category, lang)}
                    </span>
                    <h3 className="font-serif font-bold text-sm text-walnut truncate group-hover:text-forest transition-colors">
                      {lang === 'en' ? p.title : buildLocalizedPropertyHeadline(p, lang)}
                    </h3>
                    <p className="text-[11px] text-muted truncate">
                      {p.location?.locality}, {p.location?.city}
                    </p>
                  </div>
                  <p className="text-xs font-bold text-forest tabular-nums">
                    ₹{p.monthlyRentRupees?.toLocaleString('en-IN')} {t('property.perMonth')}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-heritage-lg border border-sand text-center space-y-3">
            <Heart className="w-8 h-8 text-grey mx-auto opacity-50" />
            <h4 className="font-serif font-bold text-sm text-graphite">{t('renter.noSavedTitle')}</h4>
            <p className="text-xs text-grey max-w-sm mx-auto">
              {t('renter.noSavedDesc')}
            </p>
            <Link to="/search" className="btn-primary text-xs inline-flex">
              {t('renter.exploreHomes')}
            </Link>
          </div>
        )}
      </div>

      {/* 5. Quick Tools & Support */}
      <div className="bg-ivory rounded-heritage-lg p-6 border border-sand shadow-subtle grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/map"
          className="bg-white p-4 rounded-heritage border border-sand hover:border-emerald/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-emerald/10 text-emerald flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-graphite">{t('renter.interactiveMapTitle')}</p>
            <p className="text-[11px] text-grey">{t('renter.interactiveMapDesc')}</p>
          </div>
        </Link>

        <Link
          to="/messages"
          className="bg-white p-4 rounded-heritage border border-sand hover:border-emerald/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-emerald-rich/10 text-emerald-rich flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-graphite">{t('renter.activeChatsTitle')}</p>
            <p className="text-[11px] text-grey">{t('renter.activeChatsDesc')}</p>
          </div>
        </Link>

        <Link
          to="/help"
          className="bg-white p-4 rounded-heritage border border-sand hover:border-emerald/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-gold/20 text-gold-text flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-graphite">{t('renter.verificationFaqTitle')}</p>
            <p className="text-[11px] text-grey">{t('renter.verificationFaqDesc')}</p>
          </div>
        </Link>
      </div>
    </div>
  </div>
  );
}

export default RenterDashboard;
