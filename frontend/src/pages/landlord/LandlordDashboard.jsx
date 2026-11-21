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
} from 'lucide-react';

export function LandlordDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalListings: 0,
    activeListings: 0,
    negotiationsCount: 0,
    dealsCount: 0,
    verificationsCount: 0,
  });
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

        const listings = listingsRes?.data || [];
        setStats({
          totalListings: listings.length,
          activeListings: listings.filter(l => l.status === 'ACTIVE').length,
          negotiationsCount: negRes?.data?.length || 0,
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
      {/* Landlord Welcome Banner */}
      <div className="bg-forest text-ivory p-6 sm:p-8 rounded-heritage-xl shadow-elevated relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gold text-forest-dark inline-block">
            Landlord Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-ivory">
            Welcome, {user?.fullName || 'Property Owner'}
          </h1>
          <p className="text-xs sm:text-sm text-ivory/80 max-w-xl">
            Manage your rental listings, review tenant counteroffers, track confirmed deals, and submit police verification applications from your unified dashboard.
          </p>
          <div className="pt-2">
            <Link to="/landlord/create-listing" className="btn-gold text-xs inline-flex items-center gap-1.5 px-4 py-2">
              <PlusCircle className="w-4 h-4" />
              <span>List New Property (8-Step Wizard)</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/landlord/my-properties"
          className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle hover:shadow-card transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">My Listings</span>
            <Building2 className="w-5 h-5 text-emerald" />
          </div>
          <p className="text-2xl font-bold text-forest mt-2">{loading ? '...' : stats.totalListings}</p>
          <span className="text-[11px] text-emerald font-medium inline-flex items-center gap-1 mt-2">
            {stats.activeListings} Active Listings <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/landlord/negotiations"
          className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle hover:shadow-card transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Offers & Terms</span>
            <Scale className="w-5 h-5 text-gold" />
          </div>
          <p className="text-2xl font-bold text-forest mt-2">{loading ? '...' : stats.negotiationsCount}</p>
          <span className="text-[11px] text-emerald font-medium inline-flex items-center gap-1 mt-2">
            Review counteroffers <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/landlord/deals"
          className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle hover:shadow-card transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Confirmed Deals</span>
            <FileCheck2 className="w-5 h-5 text-emerald" />
          </div>
          <p className="text-2xl font-bold text-forest mt-2">{loading ? '...' : stats.dealsCount}</p>
          <span className="text-[11px] text-emerald font-medium inline-flex items-center gap-1 mt-2">
            View lease records <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        <Link
          to="/landlord/verification"
          className="bg-white p-5 rounded-heritage-lg border border-softgrey-border shadow-subtle hover:shadow-card transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-charcoal-muted">Police Verification</span>
            <ShieldCheck className="w-5 h-5 text-forest" />
          </div>
          <p className="text-2xl font-bold text-forest mt-2">{loading ? '...' : stats.verificationsCount}</p>
          <span className="text-[11px] text-emerald font-medium inline-flex items-center gap-1 mt-2">
            Dossier submissions <ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-white p-6 rounded-heritage-xl border border-softgrey-border shadow-card space-y-4">
        <h2 className="text-base font-bold text-forest">Landlord Controls & Navigation</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <Link
            to="/landlord/create-listing"
            className="p-4 rounded-heritage bg-ivory border border-softgrey-border hover:bg-emerald/10 transition-all flex items-center gap-3"
          >
            <PlusCircle className="w-5 h-5 text-emerald shrink-0" />
            <div>
              <p className="text-sm font-bold text-forest">List Property</p>
              <p className="text-[11px] text-charcoal-muted">Publish flat, house, or PG accommodation</p>
            </div>
          </Link>

          <Link
            to="/landlord/verification"
            className="p-4 rounded-heritage bg-ivory border border-softgrey-border hover:bg-emerald/10 transition-all flex items-center gap-3"
          >
            <ShieldCheck className="w-5 h-5 text-emerald shrink-0" />
            <div>
              <p className="text-sm font-bold text-forest">Tenant Verification</p>
              <p className="text-[11px] text-charcoal-muted">Submit official police portal references</p>
            </div>
          </Link>

          <Link
            to="/messages"
            className="p-4 rounded-heritage bg-ivory border border-softgrey-border hover:bg-emerald/10 transition-all flex items-center gap-3"
          >
            <MessageSquare className="w-5 h-5 text-emerald shrink-0" />
            <div>
              <p className="text-sm font-bold text-forest">Tenant Conversations</p>
              <p className="text-[11px] text-charcoal-muted">Respond to enquiries & walkthrough requests</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LandlordDashboard;

