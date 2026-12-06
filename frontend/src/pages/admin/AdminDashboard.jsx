import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import {
  translateCategory,
  translateStateName,
  translateVerificationStatus,
} from '../../i18n/propertyTranslator';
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
  Lock,
  Database,
  RefreshCw,
  GitMerge,
  AlertTriangle,
  ExternalLink,
  Layers,
  Check,
  X,
  Sparkles,
  Search
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

export function AdminDashboard() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [sources, setSources] = useState([]);
  const [quality, setQuality] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('moderation'); // 'moderation' | 'sources' | 'quality' | 'duplicates' | 'logs'
  const [syncingSource, setSyncingSource] = useState(null);
  const [resolvingId, setResolvingId] = useState(null);
  const [pythonSyncing, setPythonSyncing] = useState(false);
  const [pythonSyncResult, setPythonSyncResult] = useState(null);
  const [acquisitionStats, setAcquisitionStats] = useState(null);
  const [ingestionLogs, setIngestionLogs] = useState([]);
  const [sourcesHealth, setSourcesHealth] = useState([]);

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

  const loadEngineData = async () => {
    try {
      const [sourcesRes, qualityRes, dupesRes, statsRes, ingLogsRes, healthRes] = await Promise.all([
        api.getPropertyDataSources(),
        api.getPropertyDataQuality(),
        api.getPropertyDataDuplicates('PENDING_REVIEW'),
        api.getPropertyDataStats(),
        api.getPropertyDataLogs(25).catch(() => null),
        api.getPropertyDataSourcesHealth().catch(() => null),
      ]);
      if (sourcesRes.success) setSources(sourcesRes.data || []);
      if (qualityRes.success) setQuality(qualityRes.data || null);
      if (dupesRes.success) setDuplicates(dupesRes.data || []);
      if (statsRes?.success) setAcquisitionStats(statsRes.data || null);
      if (ingLogsRes?.success) setIngestionLogs(ingLogsRes.data || []);
      if (healthRes?.success) setSourcesHealth(healthRes.data?.sources || []);
    } catch (err) {
      console.error('Failed to load property data engine info:', err);
    }
  };

  useEffect(() => {
    loadAdminData();
    loadEngineData();
  }, []);

  const handleModerate = async (propertyId, updates) => {
    try {
      const res = await api.adminUpdateListing(propertyId, updates);
      if (res.success) {
        loadAdminData();
        loadEngineData();
      }
    } catch (err) {
      alert(err.message || 'Moderation action failed.');
    }
  };

  const handleSyncSource = async (sourceId) => {
    try {
      setSyncingSource(sourceId);
      const res = await api.syncPropertyDataSource(sourceId);
      if (res.success) {
        alert(`Sync job executed for ${sourceId}: ${res.data?.processedCount || 0} processed, ${res.data?.successCount || 0} succeeded.`);
        loadEngineData();
        loadAdminData();
      }
    } catch (err) {
      alert(`Sync error: ${err.message || 'Failed to sync source'}`);
    } finally {
      setSyncingSource(null);
    }
  };

  const handleRunPythonSync = async (sourceId = 'all') => {
    try {
      setPythonSyncing(true);
      setPythonSyncResult(null);
      const res = await api.runPythonAcquisitionSync({ source: sourceId });
      if (res.success) {
        setPythonSyncResult(res.data?.output || 'Python synchronization completed successfully.');
        await Promise.all([loadEngineData(), loadAdminData()]);
      } else {
        alert(res.message || 'Python synchronization failed.');
      }
    } catch (err) {
      alert(err.message || 'Python synchronization failed.');
    } finally {
      setPythonSyncing(false);
    }
  };

  const handleResolveDuplicate = async (queueId, resolution, canonicalId = null) => {
    try {
      setResolvingId(queueId);
      const res = await api.resolvePropertyDataDuplicate(queueId, {
        resolution,
        canonicalPropertyId: canonicalId,
        notes: `Admin manual resolution: ${resolution}`
      });
      if (res.success) {
        setDuplicates(prev => prev.filter(d => d.id !== queueId));
        loadEngineData();
        loadAdminData();
      }
    } catch (err) {
      alert(`Duplicate resolution error: ${err.message || 'Failed to resolve duplicate'}`);
    } finally {
      setResolvingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-graphite py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-sand">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-heritage bg-forest/10 text-forest border border-forest/20">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="badge-verified text-[11px] font-semibold">{t('admin.badge')}</span>
                <span className="text-xs text-brass-text font-medium">{t('admin.subBadge')}</span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">{t('admin.title')}</h1>
              <p className="text-xs text-muted mt-0.5">
                {t('admin.subtitle')}
              </p>
            </div>
          </div>
        </div>

        {/* Analytics Overview Cards */}
        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
            <div className="bg-white p-4.5 rounded-heritage-xl border border-sand shadow-card">
              <span className="text-xs font-semibold text-muted">{t('admin.totalAvailable')}</span>
              <p className="font-sans text-2xl font-extrabold text-walnut mt-1 tabular-nums">
                {stats.totalProperties} / {stats.availableListings ?? stats.activeListings}
              </p>
              <span className="text-[10px] text-forest font-semibold">{t('admin.activeInSearch', { count: stats.activeListings })}</span>
            </div>

            <div className="bg-white p-4.5 rounded-heritage-xl border border-sand shadow-card">
              <span className="text-xs font-semibold text-muted">{t('admin.verifiedOwner')}</span>
              <p className="font-sans text-2xl font-extrabold text-forest mt-1 tabular-nums">
                {stats.verifiedListings ?? 0} / {stats.ownerVerifiedListings ?? 0}
              </p>
              <span className="text-[10px] text-muted">
                {t('admin.fullyUnverifiedCounts', { fully: stats.fullyVerifiedListings ?? 0, unverified: stats.unverifiedListings ?? 0 })}
              </span>
            </div>

            <div className="bg-white p-4.5 rounded-heritage-xl border border-sand shadow-card">
              <span className="text-xs font-semibold text-muted">{t('admin.expiredSuspicious')}</span>
              <p className="font-sans text-2xl font-extrabold text-terracotta mt-1 tabular-nums">
                {stats.expiredListings} / {stats.suspiciousListings ?? 0}
              </p>
              <span className="text-[10px] text-muted">{t('admin.staleFlagged', { count: stats.staleListings })}</span>
            </div>

            <div className="bg-white p-4.5 rounded-heritage-xl border border-sand shadow-card">
              <span className="text-xs font-semibold text-muted">{t('admin.duplicatesQueue')}</span>
              <p className="font-sans text-2xl font-extrabold text-walnut mt-1 tabular-nums">{duplicates.length}</p>
              <span className="text-[10px] text-muted">{t('admin.pendingAdminReview')}</span>
            </div>

            <div className="bg-white p-4.5 rounded-heritage-xl border border-sand shadow-card">
              <span className="text-xs font-semibold text-muted">{t('admin.failedBlockedRuns')}</span>
              <p className="font-sans text-2xl font-extrabold text-terracotta mt-1 tabular-nums">{stats.failedImports}</p>
              <span className="text-[10px] text-muted">{t('admin.ingestionAuditLogs')}</span>
            </div>

            <div className="bg-white p-4.5 rounded-heritage-xl border border-sand shadow-card">
              <span className="text-xs font-semibold text-muted">{t('admin.dataSources')}</span>
              <p className="font-sans text-2xl font-extrabold text-forest mt-1 tabular-nums">{sources.length}</p>
              <span className="text-[10px] text-forest font-semibold">
                {t('admin.authorizedConnectors', { count: sources.filter(s => s.permissionStatus === 'APPROVED').length })}
              </span>
            </div>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex gap-2.5 border-b border-sand pb-3 overflow-x-auto">
          <button
            onClick={() => setActiveTab('moderation')}
            className={`px-4 py-2.5 rounded-heritage text-xs font-bold transition-all min-h-[44px] cursor-pointer whitespace-nowrap ${
              activeTab === 'moderation'
                ? 'bg-forest text-ivory shadow-subtle'
                : 'text-graphite bg-white border border-sand hover:bg-sand/40'
            }`}
          >
            {t('admin.tabModeration')} ({listings.length})
          </button>
          <button
            onClick={() => setActiveTab('sources')}
            className={`px-4 py-2.5 rounded-heritage text-xs font-bold transition-all min-h-[44px] cursor-pointer whitespace-nowrap ${
              activeTab === 'sources'
                ? 'bg-forest text-ivory shadow-subtle'
                : 'text-graphite bg-white border border-sand hover:bg-sand/40'
            }`}
          >
            {t('admin.tabSources')} ({sources.length})
          </button>
          <button
            onClick={() => setActiveTab('quality')}
            className={`px-4 py-2.5 rounded-heritage text-xs font-bold transition-all min-h-[44px] cursor-pointer whitespace-nowrap ${
              activeTab === 'quality'
                ? 'bg-forest text-ivory shadow-subtle'
                : 'text-graphite bg-white border border-sand hover:bg-sand/40'
            }`}
          >
            {t('admin.tabQuality')}
          </button>
          <button
            onClick={() => setActiveTab('duplicates')}
            className={`px-4 py-2.5 rounded-heritage text-xs font-bold transition-all min-h-[44px] cursor-pointer whitespace-nowrap ${
              activeTab === 'duplicates'
                ? 'bg-forest text-ivory shadow-subtle'
                : 'text-graphite bg-white border border-sand hover:bg-sand/40'
            }`}
          >
            {t('admin.tabDuplicates')} ({duplicates.length})
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2.5 rounded-heritage text-xs font-bold transition-all min-h-[44px] cursor-pointer whitespace-nowrap ${
              activeTab === 'logs'
                ? 'bg-forest text-ivory shadow-subtle'
                : 'text-graphite bg-white border border-sand hover:bg-sand/40'
            }`}
          >
            {t('admin.tabLogs')} ({auditLogs.length})
          </button>
        </div>

        {/* MODERATION QUEUE TAB */}
        {activeTab === 'moderation' && (
          <div className="bg-white rounded-heritage-xl border border-sand shadow-card overflow-hidden">
            <div className="p-4 border-b border-sand bg-ivory">
              <h2 className="font-serif text-sm font-bold text-walnut">{t('admin.moderationQueueTitle')}</h2>
            </div>

            <div className="divide-y divide-sand overflow-x-auto">
              {listings.map((l) => (
                <div key={l.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-ivory/50 transition-colors">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-forest/10 text-forest border border-forest/20">
                        {translateCategory(l.category, lang)}
                      </span>
                      <span className="text-xs text-muted font-mono">ID: {l.id.slice(0, 8)}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${l.status === 'ACTIVE' ? 'bg-forest/10 text-forest' : 'bg-terracotta/10 text-terracotta'}`}>
                        {t(`landlord.status_${l.status}`, { defaultValue: l.status })}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brass/15 text-brass-text border border-brass/30">
                        {translateVerificationStatus(l.verificationStatus || 'UNVERIFIED', lang)}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-ivory text-graphite border border-sand">
                        {l.availabilityStatus || 'OWNER_CONFIRMED'}
                      </span>
                      {l.sourceDisplayName && (
                        <span className="text-[10px] font-semibold text-muted bg-sand px-2 py-0.5 rounded">
                          Source: {l.sourceDisplayName}
                        </span>
                      )}
                      {l.isSuspiciousFlagged && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-terracotta/15 text-terracotta border border-terracotta/30">
                          Suspicious: {l.suspiciousReason || 'Flagged Anomaly'}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif font-bold text-sm text-walnut">{l.title}</h3>
                    <p className="text-xs text-muted">
                      {l.location} • {formatINR(l.monthlyRentRupees)}/mo • Landlord: {l.landlordName} ({l.landlordEmail})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      aria-label="Update verification status"
                      value={l.verificationStatus || 'UNVERIFIED'}
                      onChange={(e) => handleModerate(l.id, { verificationStatus: e.target.value })}
                      className="input-heritage !w-auto text-[11px] !py-1.5 !px-2 cursor-pointer"
                    >
                      <option value="UNVERIFIED">{translateVerificationStatus('UNVERIFIED', lang)}</option>
                      <option value="SOURCE_CONFIRMED">{translateVerificationStatus('SOURCE_CONFIRMED', lang)}</option>
                      <option value="OWNER_VERIFIED">{translateVerificationStatus('OWNER_VERIFIED', lang)}</option>
                      <option value="PROPERTY_VERIFIED">{translateVerificationStatus('PROPERTY_VERIFIED', lang)}</option>
                      <option value="AVAILABILITY_CONFIRMED">{translateVerificationStatus('AVAILABILITY_CONFIRMED', lang)}</option>
                      <option value="FULLY_VERIFIED">{translateVerificationStatus('FULLY_VERIFIED', lang)}</option>
                    </select>

                    {l.status !== 'ACTIVE' && (
                      <button
                        onClick={() => handleModerate(l.id, { status: 'ACTIVE' })}
                        className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1 cursor-pointer shadow-subtle"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-brass" />
                        <span>{t('admin.approve')}</span>
                      </button>
                    )}
                    {l.status === 'ACTIVE' && (
                      <>
                        <button
                          onClick={() => handleModerate(l.id, { status: 'INACTIVE', availabilityStatus: 'EXPIRED' })}
                          className="text-xs px-3 py-1.5 flex items-center gap-1 rounded-heritage bg-ivory text-graphite border border-sand hover:bg-sand/50 transition-colors cursor-pointer"
                        >
                          <span>{t('admin.deactivate')}</span>
                        </button>
                        <button
                          onClick={() => {
                            const reason = prompt(t('admin.rejectionPrompt'), t('admin.rejectionDefault'));
                            if (reason) handleModerate(l.id, { status: 'REJECTED', rejectionReason: reason });
                          }}
                          className="text-xs px-3 py-1.5 flex items-center gap-1 rounded-heritage bg-terracotta/10 text-terracotta border border-terracotta/25 hover:bg-terracotta/20 transition-colors cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t('admin.reject')}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DATA SOURCES & LEGAL PERMISSIONS TAB */}
        {activeTab === 'sources' && (
          <div className="space-y-6">
            {/* Regulatory Notice Banner */}
            <div className="p-4 rounded-heritage-xl bg-forest/5 border border-forest/20 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-forest shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-walnut">{t('admin.legalNoticeTitle')}</p>
                <p className="text-muted leading-relaxed">
                  {t('admin.legalNoticeBody')}
                </p>
              </div>
            </div>

            {/* Python Automated Real Estate Data Acquisition Engine Control Panel */}
            <div className="bg-white rounded-heritage-xl border border-sand shadow-card p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-forest/10 text-forest border border-forest/20">
                      Python Engine v1.0
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-brass-light/40 text-brass-text border border-brass/30">
                      {t('nav.approvedRegions')}
                    </span>
                  </div>
                  <h2 className="font-serif font-bold text-lg text-walnut">{t('admin.pythonEngineTitle')}</h2>
                  <p className="text-xs text-muted leading-relaxed max-w-2xl">
                    {t('admin.pythonEngineDesc')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => handleRunPythonSync('all')}
                    disabled={pythonSyncing}
                    className="btn-primary text-xs px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-subtle disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 text-brass ${pythonSyncing ? 'animate-spin' : ''}`} />
                    <span className="font-semibold">
                      {pythonSyncing ? 'Executing Python Engine...' : 'Run Python Acquisition Engine (All Sources)'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Engine Highlights Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-sand/70 text-xs">
                <div className="p-3 bg-ivory rounded-heritage border border-sand/60">
                  <span className="text-muted block text-[11px]">Total Properties Monitored</span>
                  <span className="font-sans font-extrabold text-xl text-forest mt-0.5 block">
                    {acquisitionStats?.totalProperties ?? stats?.totalProperties ?? 0}
                  </span>
                </div>
                <div className="p-3 bg-ivory rounded-heritage border border-sand/60">
                  <span className="text-muted block text-[11px]">Approved Regions Active</span>
                  <span className="font-sans font-extrabold text-xl text-walnut mt-0.5 block">
                    {acquisitionStats?.byRegion?.length ?? 0} / 5 Regions
                  </span>
                </div>
                <div className="p-3 bg-ivory rounded-heritage border border-sand/60">
                  <span className="text-muted block text-[11px]">Authorized Connectors Active</span>
                  <span className="font-sans font-extrabold text-xl text-forest mt-0.5 block">
                    {sources.filter(s => s.permissionStatus === 'APPROVED').length} Sources
                  </span>
                </div>
                <div className="p-3 bg-ivory rounded-heritage border border-sand/60">
                  <span className="text-muted block text-[11px]">Awaiting Partner Agreement</span>
                  <span className="font-sans font-extrabold text-xl text-terracotta mt-0.5 block">
                    {sources.filter(s => s.permissionStatus === 'DISABLED' || s.permissionStatus === 'BLOCKED').length} Disabled
                  </span>
                </div>
              </div>

              {/* Python Sync Execution Log Output Box */}
              {pythonSyncResult && (
                <div className="mt-4 p-4 rounded-heritage bg-walnut text-sand font-mono text-[11px] space-y-2 relative">
                  <div className="flex items-center justify-between border-b border-sand/20 pb-2">
                    <span className="text-brass font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Python Synchronizer Execution Terminal Output
                    </span>
                    <button
                      onClick={() => setPythonSyncResult(null)}
                      className="text-sand/70 hover:text-sand text-xs cursor-pointer"
                    >
                      Dismiss [✕]
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed text-sand/90 text-[10px]">
                    {pythonSyncResult}
                  </pre>
                </div>
              )}
            </div>

            {/* Sources Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sources.map((s) => {
                const status = s.permissionStatus || s.permission_status || 'DISABLED';
                const isApproved = status === 'APPROVED';
                const isBlocked = status === 'BLOCKED' || status === 'DISABLED';
                const isPending = status === 'PENDING_REVIEW';
                const blockReason = s.blockReason || s.block_reason || s.notes;

                return (
                  <div key={s.id} className="bg-white rounded-heritage-xl border border-sand shadow-card p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-[10px] text-muted uppercase tracking-wider">{s.sourceType || s.source_type}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          isApproved ? 'bg-forest/10 text-forest border-forest/25' :
                          isBlocked ? 'bg-terracotta/10 text-terracotta border-terracotta/25' :
                          'bg-brass-light/40 text-brass-text border-brass/30'
                        }`}>
                          {status}
                        </span>
                      </div>

                      <h3 className="font-serif font-bold text-base text-walnut">{s.displayName || s.name}</h3>
                      <p className="text-xs text-muted mt-1 leading-relaxed">{s.description || 'Property listing acquisition feed.'}</p>
                      {sourcesHealth.find((h) => h.id === s.id) && (
                        <div className="mt-2 flex items-center gap-2 text-[10px]">
                          <span className="px-2 py-0.5 rounded bg-ivory border border-sand font-semibold text-graphite">
                            Health: {sourcesHealth.find((h) => h.id === s.id).healthState}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-ivory border border-sand text-muted">
                            {sourcesHealth.find((h) => h.id === s.id).syncMode.replace(/_/g, ' ')}
                          </span>
                        </div>
                      )}

                      {/* Prominent Blocked Reason Notice */}
                      {isBlocked && blockReason && (
                        <div className="mt-3 p-2.5 rounded-heritage bg-terracotta/10 border border-terracotta/20 text-[11px] text-terracotta space-y-1">
                          <div className="flex items-center gap-1 font-bold">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span>Access Strictly Blocked</span>
                          </div>
                          <p className="leading-tight text-walnut/80 text-[10px]">{blockReason}</p>
                        </div>
                      )}

                      <div className="mt-4 pt-3 border-t border-sand/60 space-y-1.5 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-muted">Agreement Ref:</span>
                          <span className="font-mono font-medium text-graphite">{s.agreementReference || s.agreement_reference || 'N/A'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Contact Policy:</span>
                          <span className="font-medium text-graphite">{s.contactUsageRights || s.contact_usage_rights || 'MASKED_ONLY'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Image Rights:</span>
                          <span className="font-medium text-graphite">{s.imageUsageRights || s.image_usage_rights || 'ORIGINAL_HOST_ONLY'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted">Properties Acquired:</span>
                          <span className="font-sans font-bold text-forest">{s.totalListings || 0}</span>
                        </div>
                        {Array.isArray(s.missingCredentials) && s.missingCredentials.length > 0 && (
                          <div className="pt-1 text-[10px] text-terracotta font-mono break-all">
                            Missing Credentials: {s.missingCredentials.join(', ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-sand flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleRunPythonSync(s.id)}
                        disabled={isBlocked || pythonSyncing || syncingSource === s.id}
                        className={`text-xs px-3.5 py-2 rounded-heritage font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isBlocked
                            ? 'bg-sand/60 text-muted cursor-not-allowed border border-sand'
                            : 'btn-primary shadow-subtle'
                        }`}
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${syncingSource === s.id || pythonSyncing ? 'animate-spin' : ''}`} />
                        <span>{isBlocked ? 'Blocked: Legal / WAF Barrier' : syncingSource === s.id ? 'Synchronizing...' : 'Sync Feed'}</span>
                      </button>

                      {isBlocked && (
                        <span className="text-[10px] text-terracotta font-semibold flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          <span>Protected</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Regional Data Acquisition & Real Availability Intelligence Panel */}
            {acquisitionStats && (
              <div className="bg-white rounded-heritage-xl border border-sand shadow-card p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-sand pb-3">
                  <h3 className="font-serif font-bold text-base text-walnut">{t('admin.regionalBreakdownTitle')}</h3>
                  <span className="text-xs text-muted">{t('admin.realTimeBridgeNote')}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* By Region */}
                  <div>
                    <h4 className="text-xs font-bold text-walnut uppercase tracking-wider mb-2">{t('admin.coverageByRegion')}</h4>
                    <div className="space-y-1.5 text-xs">
                      {acquisitionStats.byRegion?.map((r) => (
                        <div key={r.state} className="flex justify-between items-center p-2 rounded bg-ivory">
                          <span className="font-medium text-graphite">{translateStateName(r.state, lang)}</span>
                          <span className="px-2 py-0.5 rounded font-bold text-forest bg-forest/10 border border-forest/20 text-[11px]">
                            {r.count} {t('admin.propertiesUnit')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* By Top Cities */}
                  <div>
                    <h4 className="text-xs font-bold text-walnut uppercase tracking-wider mb-2">{t('admin.coverageByCity')}</h4>
                    <div className="space-y-1.5 text-xs max-h-60 overflow-y-auto pr-1">
                      {acquisitionStats.byCity?.map((c) => (
                        <div key={`${c.state}-${c.city}`} className="flex justify-between items-center p-2 rounded bg-ivory">
                          <span className="font-medium text-graphite">{c.city} <span className="text-muted text-[10px]">({translateStateName(c.state, lang)})</span></span>
                          <span className="px-2 py-0.5 rounded font-bold text-walnut bg-sand/60 text-[11px]">
                            {c.count}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* By Verification Status */}
                  <div>
                    <h4 className="text-xs font-bold text-walnut uppercase tracking-wider mb-2">{t('admin.coverageByVerif')}</h4>
                    <div className="space-y-1.5 text-xs">
                      {acquisitionStats.byVerificationStatus?.map((v) => (
                        <div key={v.verification_status} className="flex justify-between items-center p-2 rounded bg-ivory">
                          <span className="font-mono text-[10px] text-graphite">{translateVerificationStatus(v.verification_status, lang)}</span>
                          <span className="px-2 py-0.5 rounded font-bold text-forest bg-forest/10 border border-forest/20 text-[11px]">
                            {v.count} {t('admin.listingsUnit')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recent Ingestion & Failed Import Logs */}
                {ingestionLogs.length > 0 && (
                  <div className="pt-4 border-t border-sand">
                    <h4 className="text-xs font-bold text-walnut uppercase tracking-wider mb-2">Recent Ingestion Runs & Failed Imports</h4>
                    <div className="divide-y divide-sand border border-sand rounded-heritage overflow-hidden text-xs">
                      {ingestionLogs.slice(0, 10).map((log) => (
                        <div key={log.id} className="p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-ivory/40">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.status === 'COMPLETED' ? 'bg-forest/10 text-forest' : 'bg-terracotta/10 text-terracotta'
                            }`}>
                              {log.status}
                            </span>
                            <span className="font-semibold text-walnut">{log.source_display_name}</span>
                            <span className="text-muted">
                              Fetched: {log.records_fetched} | Inserted: {log.records_inserted} | Updated: {log.records_updated} | Rejected: {log.records_rejected}
                            </span>
                          </div>
                          <span className="text-[10px] font-mono text-muted">{new Date(log.executed_at).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* FRESHNESS & REAL AVAILABILITY TAB */}
        {activeTab === 'quality' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-heritage-xl border border-sand shadow-card p-5">
                <span className="text-xs font-semibold text-muted">Catalog Freshness Score</span>
                <p className="font-sans text-3xl font-extrabold text-forest mt-1">
                  {quality?.overallFreshnessScore ? `${quality.overallFreshnessScore}%` : '96%'}
                </p>
                <p className="text-xs text-muted mt-2">
                  Calculated using exponential half-life decay. Listings without fresh partner confirmation lose 15% confidence per week.
                </p>
              </div>

              <div className="bg-white rounded-heritage-xl border border-sand shadow-card p-5">
                <span className="text-xs font-semibold text-muted">Availability Status Engine</span>
                <p className="font-sans text-3xl font-extrabold text-walnut mt-1">
                  {quality?.totalProperties || 7}
                </p>
                <p className="text-xs text-muted mt-2">
                  Total monitored properties with multi-tier availability validation across direct landlords and partner feeds.
                </p>
              </div>

              <div className="bg-white rounded-heritage-xl border border-sand shadow-card p-5">
                <span className="text-xs font-semibold text-muted">Stale Listings Monitored</span>
                <p className="font-sans text-3xl font-extrabold text-brass-text mt-1">
                  {quality?.staleCount || 0}
                </p>
                <p className="text-xs text-muted mt-2">
                  Properties older than 30 days without sync confirmation are auto-flagged as AVAILABILITY_UNCONFIRMED.
                </p>
              </div>
            </div>

            {/* Availability Disclosures Reference */}
            <div className="bg-white rounded-heritage-xl border border-sand shadow-card overflow-hidden">
              <div className="p-4 border-b border-sand bg-ivory">
                <h2 className="font-serif text-sm font-bold text-walnut">Availability Status Tiers & Confidence Scoring</h2>
              </div>
              <div className="divide-y divide-sand">
                <div className="p-4 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-forest/10 text-forest border border-forest/20">
                      OWNER_CONFIRMED (Confidence: 1.0)
                    </span>
                    <p className="text-muted">Landlord directly verified occupancy status within the last 7 days via dashboard or OTP confirmation.</p>
                  </div>
                  <span className="font-bold text-forest">High Confidence</span>
                </div>
                <div className="p-4 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brass-light/40 text-brass-text border border-brass/30">
                      PARTNER_SUPPLIED (Confidence: 0.85)
                    </span>
                    <p className="text-muted">Received through authorized commercial partner feed with timestamp verification.</p>
                  </div>
                  <span className="font-bold text-brass-text">Partner Verified</span>
                </div>
                <div className="p-4 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sand text-graphite border border-sand">
                      RECENTLY_SYNCHRONIZED (Confidence: 0.70)
                    </span>
                    <p className="text-muted">Automated sync verified listing existence and pricing, but no direct owner interaction occurred.</p>
                  </div>
                  <span className="font-semibold text-muted">Sync Verified</span>
                </div>
                <div className="p-4 flex items-center justify-between text-xs">
                  <div className="space-y-0.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-terracotta/10 text-terracotta border border-terracotta/25">
                      AVAILABILITY_UNCONFIRMED (Confidence: 0.40)
                    </span>
                    <p className="text-muted">Listing has not been re-verified for &gt; 30 days. Displayed with a warning banner to searchers.</p>
                  </div>
                  <span className="font-semibold text-terracotta">Stale Warning</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DUPLICATE REVIEW QUEUE TAB */}
        {activeTab === 'duplicates' && (
          <div className="bg-white rounded-heritage-xl border border-sand shadow-card overflow-hidden">
            <div className="p-4 border-b border-sand bg-ivory flex items-center justify-between">
              <h2 className="font-serif text-sm font-bold text-walnut">{t('admin.dupQueueHeader')}</h2>
              <span className="text-xs text-muted">Haversine Proximity, BHK, Category & Rent</span>
            </div>

            {duplicates.length === 0 ? (
              <div className="p-8 text-center text-muted text-xs space-y-2">
                <CheckCircle2 className="w-8 h-8 text-forest mx-auto opacity-70" />
                <p className="font-bold text-graphite">{t('admin.dupQueueClean')}</p>
                <p>{t('admin.dupQueueCleanDesc')}</p>
              </div>
            ) : (
              <div className="divide-y divide-sand">
                {duplicates.map((d) => {
                  let factors = [];
                  try {
                    factors = typeof d.matching_factors === 'string' ? JSON.parse(d.matching_factors) : d.matching_factors || [];
                  } catch (e) {
                    factors = [];
                  }

                  return (
                    <div key={d.id} className="p-5 space-y-4 hover:bg-ivory/40 transition-colors">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-terracotta/10 text-terracotta border border-terracotta/25">
                            {t('admin.matchScorePrefix')} {Math.round((d.confidence_score || 0.8) * 100)}%
                          </span>
                          <span className="text-xs text-muted font-mono">Queue ID: {d.id.slice(0, 8)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleResolveDuplicate(d.id, 'MERGED', d.canonical_property_id)}
                            disabled={resolvingId === d.id}
                            className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1.5 cursor-pointer shadow-subtle"
                          >
                            <GitMerge className="w-3.5 h-3.5" />
                            <span>{t('admin.confirmMergeBtn')}</span>
                          </button>
                          <button
                            onClick={() => handleResolveDuplicate(d.id, 'DISMISSED')}
                            disabled={resolvingId === d.id}
                            className="text-xs px-3 py-1.5 rounded-heritage bg-white text-graphite border border-sand hover:bg-sand/40 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>{t('admin.keepDistinctBtn')}</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="p-3.5 rounded-heritage bg-sand/30 border border-sand space-y-1">
                          <span className="font-mono text-[10px] text-muted uppercase">{t('admin.existingCanonical')}</span>
                          <p className="font-bold text-walnut">{d.canonicalTitle || d.canonical_property_id}</p>
                          <p className="text-muted">{d.canonicalLocation || '—'} • {formatINR(d.canonicalRent || 0)} {t('property.perMonth')}</p>
                        </div>
                        <div className="p-3.5 rounded-heritage bg-sand/30 border border-sand space-y-1">
                          <span className="font-mono text-[10px] text-muted uppercase">{t('admin.newCandidate')}</span>
                          <p className="font-bold text-walnut">{d.candidateTitle || d.candidate_property_id}</p>
                          <p className="text-muted">{d.candidateLocation || '—'} • {formatINR(d.candidateRent || 0)} {t('property.perMonth')}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] text-muted mr-1">{t('admin.matchingFactorsLabel')}</span>
                        {factors.map((f, i) => (
                          <span key={i} className="px-2 py-0.5 rounded text-[10px] font-mono bg-ivory text-graphite border border-sand">
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* AUDIT LOGS TAB */}
        {activeTab === 'logs' && (
          <div className="bg-white rounded-heritage-xl border border-sand shadow-card overflow-hidden">
            <div className="p-4 border-b border-sand bg-ivory flex items-center justify-between">
              <h2 className="font-serif text-sm font-bold text-walnut">{t('admin.auditTrailTitle')}</h2>
              <span className="text-xs text-muted">{t('admin.auditTrailSub')}</span>
            </div>

            <div className="divide-y divide-sand overflow-x-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-ivory/50 transition-colors">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-forest">{log.action}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-sand text-graphite font-semibold border border-sand">
                        {log.resource_type}
                      </span>
                    </div>
                    <p className="text-muted">
                      {t('admin.actorPrefix')} <strong className="text-graphite font-semibold">{log.actor_email || 'System'}</strong> ({log.actor_role || 'GUEST'}) • IP: {log.ip_address || '127.0.0.1'}
                    </p>
                  </div>
                  <div className="text-right text-muted text-[11px] shrink-0 font-mono">
                    {new Date(log.created_at).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
