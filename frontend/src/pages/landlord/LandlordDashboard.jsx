import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import {
  Building2,
  PlusCircle,
  Scale,
  FileCheck2,
  ShieldCheck,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  Clock,
  Eye,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

export function LandlordDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalListings: 0,
    activeListings: 0,
    negotiationsCount: 0,
    dealsCount: 0,
    verificationsCount: 0,
  });
  const [listings, setListings] = useState([]);
  const [pendingCounteroffers, setPendingCounteroffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLandlordStats() {
      try {
        const [listingsRes, negRes, dealsRes, verifRes] = await Promise.all([
          api.getLandlordListings(),
          api.getUserNegotiations('LANDLORD'),
          api.getUserDeals('LANDLORD'),
          api.getUserVerifications('LANDLORD'),
        ]);

        const rawListings = listingsRes?.data || [];
        const rawNeg = negRes?.data || [];
        const pending = rawNeg.filter(n => n.status === 'PENDING' || n.status === 'COUNTEROFFER_RECEIVED');

        setListings(rawListings);
        setPendingCounteroffers(pending);
        setStats({
          totalListings: rawListings.length,
          activeListings: rawListings.filter(l => l.status === 'ACTIVE').length,
          negotiationsCount: rawNeg.length,
          dealsCount: dealsRes?.data?.length || 0,
          verificationsCount: verifRes?.data?.length || 0,
        });
      } catch (err) {
        console.error('Failed to load landlord dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadLandlordStats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Visibly Distinct Landlord Banner (Walnut & Antique Brass Accented) */}
      <div className="bg-walnut text-ivory p-6 sm:p-8 rounded-heritage-xl shadow-elevated border-t-2 border-brass/60 relative overflow-hidden">
        <div className="absolute inset-0 bg-jali opacity-5 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brass text-walnut-dark inline-block">
                Landlord Workspace
              </span>
              <span className="text-xs text-brass font-medium">Verified Property Management</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-ivory">
              Welcome, {user?.fullName || 'Property Owner'}
            </h1>
            <p className="text-xs sm:text-sm text-ivory/80 leading-relaxed font-sans">
              Manage your listings, review incoming tenant counteroffers, track confirmed lease agreements, and initiate police verification dossiers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/landlord/create-listing"
              className="btn-primary !bg-burgundy hover:!bg-burgundy-light text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 text-brass" />
              <span>List New Property</span>
            </Link>
            <Link
              to="/landlord/my-properties"
              className="btn-secondary !bg-white/10 !text-ivory !border-white/20 hover:!bg-white/20 text-xs sm:text-sm whitespace-nowrap"
            >
              <span>Manage Listings</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Action-First Attention Banner */}
      {!loading && pendingCounteroffers.length > 0 && (
        <div className="p-4 sm:p-5 rounded-heritage-lg bg-white border-l-4 border-l-burgundy border border-softstone shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-burgundy/10 text-burgundy flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-walnut">
                {pendingCounteroffers.length} {pendingCounteroffers.length === 1 ? 'Tenant Offer Awaiting' : 'Tenant Offers Awaiting'} Your Decision
              </h3>
              <p className="text-xs text-charcoal-muted mt-0.5">
                Potential renters have submitted rental terms. Review and respond promptly to avoid offer expiry.
              </p>
            </div>
          </div>
          <Link to="/landlord/negotiations" className="btn-primary text-xs whitespace-nowrap self-start sm:self-auto">
            <span>Respond to Offers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 3. Summary Tiles Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/landlord/my-properties"
          className="bg-white p-5 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-brass/50 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">My Properties</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-olive">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-serif text-3xl font-bold text-walnut tabular-nums">
              {loading ? '—' : stats.totalListings}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-burgundy transition-colors">
              {stats.activeListings} Active Listings <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/landlord/negotiations"
          className="bg-white p-5 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-brass/50 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Enquiries & Offers</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-burgundy">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-serif text-3xl font-bold text-walnut tabular-nums">
              {loading ? '—' : stats.negotiationsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-burgundy transition-colors">
              Review terms <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/landlord/deals"
          className="bg-white p-5 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-brass/50 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Confirmed Deals</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-olive">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-serif text-3xl font-bold text-walnut tabular-nums">
              {loading ? '—' : stats.dealsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-burgundy transition-colors">
              Agreed contracts <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/landlord/verification"
          className="bg-white p-5 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-brass/50 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Police Verification</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-olive">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-serif text-3xl font-bold text-walnut tabular-nums">
              {loading ? '—' : stats.verificationsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-burgundy transition-colors">
              Manage tenant dossiers <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>
      </div>

      {/* 4. Listing Performance & Health Overview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-walnut">
            Listing Performance & Health
          </h2>
          <Link to="/landlord/my-properties" className="text-xs font-semibold text-burgundy hover:underline">
            View All Properties →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map(i => (
              <div key={i} className="h-32 bg-white rounded-heritage-lg border border-softstone animate-pulse" />
            ))}
          </div>
        ) : listings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {listings.slice(0, 4).map(listing => (
              <div
                key={listing.id}
                className="bg-white p-4 rounded-heritage-lg border border-softstone-border shadow-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-heritage bg-ivory overflow-hidden shrink-0">
                    <img
                      src={listing.coverImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=200&q=80'}
                      alt={listing.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        listing.status === 'ACTIVE' 
                          ? 'bg-olive/15 text-olive' 
                          : 'bg-softstone text-charcoal'
                      }`}>
                        {listing.status}
                      </span>
                      <span className="text-xs text-charcoal-muted tabular-nums font-semibold">
                        {formatINR(listing.monthlyRentRupees)}/mo
                      </span>
                    </div>
                    <h3 className="font-serif font-bold text-sm text-walnut mt-1 line-clamp-1">
                      {listing.title}
                    </h3>
                    <p className="text-[11px] text-charcoal-muted">
                      {listing.location?.locality}, {listing.location?.city}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2 w-full sm:w-auto justify-between border-t sm:border-t-0 pt-2 sm:pt-0 border-softstone">
                  <Link
                    to={`/properties/${listing.id}`}
                    className="text-xs font-semibold text-brass-text hover:text-burgundy inline-flex items-center gap-1"
                  >
                    <span>View Public</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-heritage-lg border border-softstone-border text-center space-y-3">
            <Building2 className="w-10 h-10 text-brass mx-auto" />
            <h4 className="font-serif font-bold text-base text-walnut">No properties listed yet</h4>
            <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
              Publish your first rental property in under 10 minutes with our guided 8-step wizard.
            </p>
            <Link to="/landlord/create-listing" className="btn-primary text-xs inline-flex mt-2">
              Start Listing Wizard
            </Link>
          </div>
        )}
      </div>

      {/* 5. Landlord Toolkit & Safety Guidelines */}
      <div className="bg-ivory rounded-heritage-lg p-6 border border-softstone bg-jali grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/landlord/create-listing"
          className="bg-white p-4 rounded-heritage border border-softstone hover:border-burgundy/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-burgundy/10 text-burgundy flex items-center justify-center shrink-0">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-walnut">8-Step Wizard</p>
            <p className="text-[11px] text-charcoal-muted">Publish flat, house or PG</p>
          </div>
        </Link>

        <Link
          to="/landlord/verification"
          className="bg-white p-4 rounded-heritage border border-softstone hover:border-burgundy/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-walnut">Tenant Dossiers</p>
            <p className="text-[11px] text-charcoal-muted">Track official state portal status</p>
          </div>
        </Link>

        <Link
          to="/messages"
          className="bg-white p-4 rounded-heritage border border-softstone hover:border-burgundy/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-brass/20 text-brass-text flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-walnut">Direct Chats</p>
            <p className="text-[11px] text-charcoal-muted">Coordinate visits with prospects</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

export default LandlordDashboard;
