import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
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
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  RefreshCw,
  LocateFixed
} from 'lucide-react';

export function RenterDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    savedCount: 0,
    negotiationsCount: 0,
    dealsCount: 0,
    verificationsCount: 0,
  });
  const [recentSaved, setRecentSaved] = useState([]);
  const [pendingOffers, setPendingOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [savedRes, negRes, dealsRes, verifRes] = await Promise.all([
        api.getSavedProperties(),
        api.getUserNegotiations('RENTER'),
        api.getUserDeals('RENTER'),
        api.getUserVerifications('RENTER'),
      ]);

      const savedList = savedRes?.data || [];
      const negList = negRes?.data || [];

      setRecentSaved(savedList.slice(0, 3));
      // Identify offers where action is pending
      const pending = negList.filter(n => n.status === 'PENDING' || n.status === 'COUNTEROFFER_RECEIVED');
      setPendingOffers(pending);

      setStats({
        savedCount: savedList.length,
        negotiationsCount: negList.length,
        dealsCount: dealsRes?.data?.length || 0,
        verificationsCount: verifRes?.data?.length || 0,
      });
    } catch (err) {
      console.error('Failed to load renter dashboard:', err);
      setError('Unable to load your latest dashboard data. Please check your connection.');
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 1. Header with Compact Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-softstone">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Renter Workspace</span>
            <span className="text-xs text-brass-text font-semibold">Discovery & Journey Hub</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">
            Namaste, {user?.fullName?.split(' ')[0] || 'Seeker'}
          </h1>
        </div>

        {/* Compact Quick Search */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
          <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-white rounded-heritage border border-softstone-border shadow-subtle focus-within:border-burgundy">
            <Search className="w-4 h-4 text-burgundy shrink-0" />
            <input
              type="text"
              placeholder="Search by city, locality or landmark..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-charcoal text-xs sm:text-sm outline-none"
            />
          </div>
          <button type="submit" className="btn-primary text-xs px-4 py-2 !min-h-[40px]">
            Find
          </button>
        </form>
      </div>

      {/* Error Retry Banner */}
      {error && (
        <div className="p-4 rounded-heritage bg-semantic-danger-bg border border-semantic-danger-border flex items-center justify-between text-semantic-danger text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={loadDashboardData} className="inline-flex items-center gap-1 font-semibold underline">
            <RefreshCw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      )}

      {/* 2. Dynamic Next Step Alert Card */}
      {!loading && pendingOffers.length > 0 && (
        <div className="p-4 sm:p-5 rounded-heritage-lg bg-white border-l-4 border-l-brass border border-softstone shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brass/20 text-brass-text flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base text-walnut">
                {pendingOffers.length} {pendingOffers.length === 1 ? 'Offer Needs' : 'Offers Need'} Your Attention
              </h3>
              <p className="text-xs text-charcoal-muted mt-0.5">
                Landlord responded to your proposed terms. Review the counteroffer to secure your move-in.
              </p>
            </div>
          </div>
          <Link to="/renter/negotiations" className="btn-primary text-xs whitespace-nowrap self-start sm:self-auto">
            <span>Review Offers</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* 3. Summary Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/renter/saved"
          className="bg-white p-5 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-burgundy/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Saved Homes</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-semantic-danger">
              <Heart className="w-4 h-4 fill-current" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-serif text-3xl font-bold text-walnut tabular-nums">
              {loading ? '—' : stats.savedCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-burgundy transition-colors">
              Compare favorites <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/renter/negotiations"
          className="bg-white p-5 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-burgundy/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Active Offers</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-burgundy">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-serif text-3xl font-bold text-walnut tabular-nums">
              {loading ? '—' : stats.negotiationsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-burgundy transition-colors">
              Manage negotiations <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/renter/deals"
          className="bg-white p-5 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-burgundy/40 hover:shadow-card transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Rental Deals</span>
            <div className="w-8 h-8 rounded-full bg-ivory flex items-center justify-center text-olive">
              <FileCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-serif text-3xl font-bold text-walnut tabular-nums">
              {loading ? '—' : stats.dealsCount}
            </p>
            <span className="text-[11px] text-brass-text font-semibold inline-flex items-center gap-1 mt-1 group-hover:text-burgundy transition-colors">
              Agreement drafts <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>

        <Link
          to="/renter/verification"
          className="bg-white p-5 rounded-heritage-lg border border-softstone-border shadow-subtle hover:border-burgundy/40 hover:shadow-card transition-all group flex flex-col justify-between"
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
              View consent dossier <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </Link>
      </div>

      {/* 4. Continue Where You Left Off */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-walnut">
            Continue Where You Left Off
          </h2>
          <Link to="/search" className="text-xs font-semibold text-burgundy hover:underline">
            Search All Properties →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-white rounded-heritage-lg border border-softstone animate-pulse" />
            ))}
          </div>
        ) : recentSaved.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentSaved.map(p => (
              <Link
                key={p.id}
                to={`/properties/${p.id}`}
                className="bg-white p-4 rounded-heritage-lg border border-softstone-border hover:border-brass/50 shadow-subtle flex gap-3 group"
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
                      {p.category}
                    </span>
                    <h3 className="font-serif font-bold text-sm text-walnut truncate group-hover:text-burgundy transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-[11px] text-charcoal-muted truncate">
                      {p.location?.locality}, {p.location?.city}
                    </p>
                  </div>
                  <p className="text-xs font-bold text-burgundy tabular-nums">
                    ₹{p.monthlyRentRupees?.toLocaleString('en-IN')} / mo
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-heritage-lg border border-softstone-border text-center space-y-3">
            <Heart className="w-8 h-8 text-charcoal-muted mx-auto opacity-50" />
            <h4 className="font-serif font-bold text-sm text-walnut">No saved homes yet</h4>
            <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
              Tap the heart icon on any property card to save it here for side-by-side comparison.
            </p>
            <Link to="/search" className="btn-primary text-xs inline-flex">
              Explore Homes
            </Link>
          </div>
        )}
      </div>

      {/* 5. Quick Tools & Support */}
      <div className="bg-ivory rounded-heritage-lg p-6 border border-softstone bg-jali grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/map"
          className="bg-white p-4 rounded-heritage border border-softstone hover:border-burgundy/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-burgundy/10 text-burgundy flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-walnut">Interactive Map</p>
            <p className="text-[11px] text-charcoal-muted">Search around your workplace</p>
          </div>
        </Link>

        <Link
          to="/messages"
          className="bg-white p-4 rounded-heritage border border-softstone hover:border-burgundy/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-walnut">Active Chats</p>
            <p className="text-[11px] text-charcoal-muted">Direct communication with landlords</p>
          </div>
        </Link>

        <Link
          to="/help"
          className="bg-white p-4 rounded-heritage border border-softstone hover:border-burgundy/40 shadow-subtle flex items-center gap-3 transition-colors"
        >
          <div className="w-10 h-10 rounded-heritage bg-brass/20 text-brass-text flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-walnut">Verification FAQ</p>
            <p className="text-[11px] text-charcoal-muted">Learn about official state processes</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

export default RenterDashboard;
