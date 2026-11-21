import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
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
  Building,
} from 'lucide-react';

export function RenterDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    savedCount: 0,
    negotiationsCount: 0,
    dealsCount: 0,
    verificationsCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [savedRes, negRes, dealsRes, verifRes] = await Promise.all([
          api.getSavedProperties(),
          api.getUserNegotiations('RENTER'),
          api.getUserDeals('RENTER'),
          api.getUserVerifications('RENTER'),
        ]);

        setStats({
          savedCount: savedRes?.data?.length || 0,
          negotiationsCount: negRes?.data?.length || 0,
          dealsCount: dealsRes?.data?.length || 0,
          verificationsCount: verifRes?.data?.length || 0,
        });
      } catch (err) {
        console.error('Failed to load renter dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-forest text-ivory p-6 sm:p-8 rounded-heritage-xl shadow-elevated relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald text-ivory inline-block">
            Renter Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-ivory">
            Namaste, {user?.fullName || 'Valued Tenant'}
          </h1>
          <p className="text-xs sm:text-sm text-ivory/80 max-w-xl">
            Track your rental journey, manage offers, review draft lease agreements, and complete assisted police verification from one secure portal.
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/renter/saved"
          className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle hover:shadow-card transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Saved Homes</span>
            <Heart className="w-5 h-5 text-semantic-danger" />
          </div>
          <p className="text-2xl font-bold text-forest mt-2">{loading ? '...' : stats.savedCount}</p>
          <span className="text-[11px] text-emerald font-medium inline-flex items-center gap-1 mt-2">
            View favorites <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/renter/negotiations"
          className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle hover:shadow-card transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Negotiations</span>
            <Scale className="w-5 h-5 text-gold" />
          </div>
          <p className="text-2xl font-bold text-forest mt-2">{loading ? '...' : stats.negotiationsCount}</p>
          <span className="text-[11px] text-emerald font-medium inline-flex items-center gap-1 mt-2">
            Review offers <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/renter/deals"
          className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle hover:shadow-card transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Agreed Deals</span>
            <FileCheck2 className="w-5 h-5 text-emerald" />
          </div>
          <p className="text-2xl font-bold text-forest mt-2">{loading ? '...' : stats.dealsCount}</p>
          <span className="text-[11px] text-emerald font-medium inline-flex items-center gap-1 mt-2">
            View agreements <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/renter/verification"
          className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle hover:shadow-card transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Police Verification</span>
            <ShieldCheck className="w-5 h-5 text-forest" />
          </div>
          <p className="text-2xl font-bold text-forest mt-2">{loading ? '...' : stats.verificationsCount}</p>
          <span className="text-[11px] text-emerald font-medium inline-flex items-center gap-1 mt-2">
            Dossier & status <ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>

      {/* Quick Launchpad Actions */}
      <div className="bg-white p-6 rounded-heritage-xl border border-softgrey-border shadow-card space-y-4">
        <h2 className="text-base font-bold text-forest">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Link
            to="/search"
            className="p-4 rounded-heritage bg-ivory border border-softgrey-border hover:bg-emerald/10 transition-all flex items-center gap-3"
          >
            <Search className="w-5 h-5 text-emerald shrink-0" />
            <div>
              <p className="text-sm font-bold text-forest">Search Properties</p>
              <p className="text-[11px] text-charcoal-muted">Explore apartments, floors, and PGs</p>
            </div>
          </Link>

          <Link
            to="/map"
            className="p-4 rounded-heritage bg-ivory border border-softgrey-border hover:bg-emerald/10 transition-all flex items-center gap-3"
          >
            <MapPin className="w-5 h-5 text-emerald shrink-0" />
            <div>
              <p className="text-sm font-bold text-forest">Map Explorer</p>
              <p className="text-[11px] text-charcoal-muted">Locate properties on interactive maps</p>
            </div>
          </Link>

          <Link
            to="/messages"
            className="p-4 rounded-heritage bg-ivory border border-softgrey-border hover:bg-emerald/10 transition-all flex items-center gap-3"
          >
            <MessageSquare className="w-5 h-5 text-emerald shrink-0" />
            <div>
              <p className="text-sm font-bold text-forest">Live Messages</p>
              <p className="text-[11px] text-charcoal-muted">Direct landlord chat with safety checks</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default RenterDashboard;

