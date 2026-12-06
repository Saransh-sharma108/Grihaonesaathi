import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { LandlordDashboardBackground } from '../../components/architectural';
import {
  translateCategory,
  buildLocalizedPropertyHeadline,
} from '../../i18n/propertyTranslator';
import {
  Building2,
  PlusCircle,
  Scale,
  FileCheck2,
  ShieldCheck,
  ArrowRight,
  Eye,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

export function LandlordDashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalListings: 0,
    activeListings: 0,
    negotiationsCount: 0,
    dealsCount: 0,
    verificationsCount: 0,
    enquiriesCount: 0,
    conversationsCount: 0,
    unreadMessagesCount: 0,
  });
  const [listings, setListings] = useState([]);
  const [pendingCounteroffers, setPendingCounteroffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLandlordStats() {
      try {
        const [listingsRes, negRes, dealsRes, verifRes, conversationsRes, connectionsRes] = await Promise.all([
          api.getLandlordListings(),
          api.getUserNegotiations('LANDLORD'),
          api.getUserDeals('LANDLORD'),
          api.getUserVerifications('LANDLORD'),
          api.getConversations(),
          api.getUserConnections('LANDLORD'),
        ]);

        const rawListings = listingsRes?.data || [];
        const rawNeg = negRes?.data || [];
        const pending = rawNeg.filter(n => n.status === 'PENDING' || n.status === 'COUNTEROFFER_RECEIVED');
        const conversations = conversationsRes?.data || [];
        const connections = connectionsRes?.data || [];

        setListings(rawListings);
        setPendingCounteroffers(pending);
        setStats({
          totalListings: rawListings.length,
          activeListings: rawListings.filter(l => l.status === 'ACTIVE').length,
          negotiationsCount: rawNeg.length,
          dealsCount: dealsRes?.data?.length || 0,
          verificationsCount: verifRes?.data?.length || 0,
          enquiriesCount: connections.length,
          conversationsCount: conversations.length,
          unreadMessagesCount: conversations.reduce((count, conversation) => count + (conversation.unreadCount || 0), 0),
        });
      } catch (err) {
        console.error('Failed to load landlord dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLandlordStats();
  }, []);

  return (
    <div className="relative min-h-screen">
      <LandlordDashboardBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Workspace Hero Banner */}
      <div className="bg-deepGreen text-ivory p-6 sm:p-8 rounded-heritage-xl shadow-card border border-deepGreen relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brass text-deepGreen inline-block">
                {t('landlord.workspaceBadge')}
              </span>
              <span className="text-xs text-brass font-medium">{t('landlord.verifiedMgmtBadge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-ivory">
              {t('landlord.greeting', { name: user?.fullName || t('landlord.ownerFallback') })}
            </h1>
            <p className="text-xs sm:text-sm text-ivory/80 leading-relaxed font-sans">
              {t('landlord.heroSubtitle')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/landlord/create-listing"
              className="btn-brass text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap font-bold"
            >
              <PlusCircle className="w-4 h-4 text-deepGreen" />
              <span>{t('landlord.addNewProperty')}</span>
            </Link>
            <Link
              to="/landlord/my-properties"
              className="btn-secondary !bg-white/10 !text-ivory !border-white/20 hover:!bg-white/20 text-xs sm:text-sm whitespace-nowrap"
            >
              <span>{t('landlord.manageListings')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Action-First Attention Banner */}
      {!loading && pendingCounteroffers.length > 0 && (
        <div className="p-4 sm:p-5 rounded-heritage-lg bg-white border-l-4 border-l-forest border border-sand shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-forest/10 text-forest flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-walnut">
                {t('landlord.tenantOffersTitle', { count: pendingCounteroffers.length })}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {t('landlord.tenantOffersDesc')}
              </p>
            </div>
          </div>
          <Link to="/landlord/negotiations" className="btn-primary text-xs whitespace-nowrap self-start sm:self-auto">
            <span>{t('landlord.respondToOffers')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 3. Summary Tiles Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/landlord/my-properties"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('landlord.myPropertiesTile')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.totalListings}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('landlord.activeCountLabel', { count: stats.activeListings })} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/landlord/negotiations"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('landlord.enquiriesOffersTile')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.negotiationsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('landlord.reviewTermsLink')} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/landlord/deals"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('landlord.confirmedDealsTile')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.dealsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('landlord.agreedContractsLink')} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/landlord/verification"
          className="bg-white p-5 rounded-heritage-lg border border-sand shadow-subtle hover:border-forest/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">{t('landlord.policeVerificationTile')}</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-forest">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-sans text-3xl font-extrabold text-walnut tabular-nums">
              {loading ? '—' : stats.verificationsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-forest transition-colors">
              {t('landlord.manageDossiersLink')} <ArrowRight className="w-3 h-3" />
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

      {/* 4. Listing Performance & Health Overview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-xl text-walnut">{t('landlord.publishedListingsTitle')}</h2>
            <p className="text-xs text-muted">{t('landlord.publishedListingsSubtitle')}</p>
          </div>
          <Link to="/landlord/create-listing" className="btn-primary text-xs flex items-center gap-1.5">
            <PlusCircle className="w-3.5 h-3.5" />
            <span>{t('landlord.addPropertyBtn')}</span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-heritage-xl border border-sand p-6 text-center text-muted text-xs">
            {t('landlord.loadingPortfolio')}
          </div>
        ) : listings.length > 0 ? (
          <div className="bg-white rounded-heritage-xl border border-sand shadow-card overflow-hidden">
            <div className="divide-y divide-sand">
              {listings.map((l) => (
                <div key={l.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-ivory/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <img
                      src={l.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=150&q=80'}
                      alt={l.title}
                      className="w-16 h-16 rounded-heritage object-cover shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="badge-verified text-[10px] uppercase font-bold">{translateCategory(l.category, lang)}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          l.status === 'ACTIVE' ? 'bg-forest/10 text-forest' : 'bg-brass/15 text-brass-text'
                        }`}>
                          {t(`landlord.status_${l.status}`, { defaultValue: l.status })}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-sm sm:text-base text-walnut mt-1">
                        {lang === 'en' ? l.title : buildLocalizedPropertyHeadline(l, lang)}
                      </h3>
                      <p className="text-xs text-muted">
                        {l.bedrooms} {t('property.bhk')} • {l.location?.locality}, {l.location?.city} • <strong className="text-forest">{formatINR(l.monthlyRentRupees)} {t('property.perMonth')}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <Link
                      to={`/properties/${l.id}`}
                      className="btn-secondary text-xs !py-1.5 !px-3 inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5 text-forest" />
                      <span>{t('landlord.viewBtn')}</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-heritage-xl border border-sand space-y-3">
            <Building2 className="w-12 h-12 text-brass mx-auto" />
            <h3 className="font-serif font-bold text-base text-walnut">{t('landlord.noListingsTitle')}</h3>
            <p className="text-xs text-muted max-w-sm mx-auto">
              {t('landlord.noListingsDesc')}
            </p>
            <Link to="/landlord/create-listing" className="btn-primary text-xs inline-flex mt-2">
              {t('landlord.listFirstPropertyBtn')}
            </Link>
          </div>
        )}
      </div>
    </div>
  </div>
  );
}

export default LandlordDashboard;
