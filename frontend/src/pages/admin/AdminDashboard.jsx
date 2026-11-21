import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import {
  ShieldAlert,
  Users,
  Building,
  CheckCircle2,
  XCircle,
  FileText,
  Activity,
  BarChart3,
  MapPin,
  Clock,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('moderation'); // 'moderation' or 'logs'

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, listingsRes, logsRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminListings(),
        api.getAuditLogs(),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (listingsRes.success) setListings(listingsRes.data);
      if (logsRes.success) setAuditLogs(logsRes.data);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleModerate = async (propertyId, status, reason = null) => {
    try {
      const res = await api.updateListingStatus(propertyId, { status, rejectionReason: reason });
      if (res.success) {
        loadAdminData();
      }
    } catch (err) {
      alert(err.message || 'Moderation action failed.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-softstone">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-heritage bg-semantic-danger-bg text-semantic-danger border border-semantic-danger-border">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-walnut">Platform Administration & Moderation</h1>
            <p className="text-xs text-charcoal-muted">
              System health overview, listing content moderation queue, and tamper-evident audit logs
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Overview Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div className="bg-white p-4 rounded-heritage-lg border border-softstone shadow-subtle">
            <span className="text-xs font-semibold text-charcoal-muted">Total Users</span>
            <p className="font-serif text-2xl font-bold text-walnut mt-1 tabular-nums">{stats.totalUsers}</p>
            <span className="text-[10px] text-charcoal-muted">{stats.totalLandlords} Landlords • {stats.totalRenters} Renters</span>
          </div>

          <div className="bg-white p-4 rounded-heritage-lg border border-softstone shadow-subtle">
            <span className="text-xs font-semibold text-charcoal-muted">Active Listings</span>
            <p className="font-serif text-2xl font-bold text-burgundy mt-1 tabular-nums">{stats.activeListings}</p>
            <span className="text-[10px] text-olive font-semibold">Indexed in search</span>
          </div>

          <div className="bg-white p-4 rounded-heritage-lg border border-softstone shadow-subtle">
            <span className="text-xs font-semibold text-charcoal-muted">Active Negotiations</span>
            <p className="font-serif text-2xl font-bold text-brass-text mt-1 tabular-nums">{stats.activeNegotiations}</p>
            <span className="text-[10px] text-brass font-semibold">Under negotiation</span>
          </div>

          <div className="bg-white p-4 rounded-heritage-lg border border-softstone shadow-subtle">
            <span className="text-xs font-semibold text-charcoal-muted">Finalized Deals</span>
            <p className="font-serif text-2xl font-bold text-olive mt-1 tabular-nums">{stats.activeDeals}</p>
            <span className="text-[10px] text-olive font-semibold">Lease records</span>
          </div>

          <div className="bg-white p-4 rounded-heritage-lg border border-softstone shadow-subtle">
            <span className="text-xs font-semibold text-charcoal-muted">Verifications</span>
            <p className="font-serif text-2xl font-bold text-walnut mt-1 tabular-nums">{stats.pendingVerifications}</p>
            <span className="text-[10px] text-charcoal-muted">In pipeline</span>
          </div>
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex gap-2 border-b border-softstone pb-2">
        <button
          onClick={() => setActiveTab('moderation')}
          className={`px-4 py-2 rounded-heritage text-xs font-bold transition-all min-h-[44px] ${
            activeTab === 'moderation'
              ? 'bg-burgundy text-white shadow-xs'
              : 'text-charcoal hover:bg-ivory'
          }`}
        >
          Listing Moderation Queue ({listings.length})
        </button>
        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2 rounded-heritage text-xs font-bold transition-all min-h-[44px] ${
            activeTab === 'logs'
              ? 'bg-burgundy text-white shadow-xs'
              : 'text-charcoal hover:bg-ivory'
          }`}
        >
          System Audit Logs ({auditLogs.length})
        </button>
      </div>

      {/* MODERATION QUEUE TAB */}
      {activeTab === 'moderation' && (
        <div className="bg-white rounded-heritage-xl border border-softstone shadow-card overflow-hidden">
          <div className="p-4 border-b border-softstone bg-ivory/50">
            <h2 className="font-serif text-sm font-bold text-walnut">Moderation & Quality Review</h2>
          </div>

          <div className="divide-y divide-softstone overflow-x-auto">
            {listings.map((l) => (
              <div key={l.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-ivory/30">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-burgundy/10 text-burgundy border border-burgundy/20">
                      {l.category}
                    </span>
                    <span className="text-xs text-charcoal-muted font-mono">ID: {l.id.slice(0, 8)}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${l.status === 'ACTIVE' ? 'bg-olive/15 text-olive' : 'bg-semantic-danger-bg text-semantic-danger'}`}>
                      {l.status}
                    </span>
                  </div>
                  <h3 className="font-serif font-bold text-sm text-walnut">{l.title}</h3>
                  <p className="text-xs text-charcoal-muted">
                    {l.location} • {formatINR(l.monthlyRentRupees)}/mo • Landlord: {l.landlordName} ({l.landlordEmail})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {l.status !== 'ACTIVE' && (
                    <button
                      onClick={() => handleModerate(l.id, 'ACTIVE')}
                      className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1 !bg-olive hover:!bg-olive-light"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}
                  {l.status === 'ACTIVE' && (
                    <button
                      onClick={() => {
                        const reason = prompt('Enter rejection / moderation reason:', 'Misleading pricing or unverified location');
                        if (reason) handleModerate(l.id, 'REJECTED', reason);
                      }}
                      className="btn-danger text-xs px-3 py-1.5 flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AUDIT LOGS TAB */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-heritage-xl border border-softstone shadow-card overflow-hidden">
          <div className="p-4 border-b border-softstone bg-ivory/50 flex items-center justify-between">
            <h2 className="font-serif text-sm font-bold text-walnut">Append-Only Tamper-Evident Audit Trail</h2>
            <span className="text-xs text-charcoal-muted">Actor IP, Role & Resource</span>
          </div>

          <div className="divide-y divide-softstone overflow-x-auto">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-ivory/30">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-olive">{log.action}</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-ivory text-charcoal font-semibold border border-softstone">
                      {log.resource_type}
                    </span>
                  </div>
                  <p className="text-charcoal-muted">
                    Actor: <strong>{log.actor_email || 'System'}</strong> ({log.actor_role || 'GUEST'}) • IP: {log.ip_address || '127.0.0.1'}
                  </p>
                </div>
                <div className="text-right text-charcoal-muted text-[11px] shrink-0 font-mono">
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
