import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { LAUNCH_REGIONS } from '../../constants/regions';
import { translateStateName, formatLocalizedDate } from '../../i18n/propertyTranslator';
import {
  ShieldCheck,
  PlusCircle,
  FileCheck2,
  ExternalLink,
  Clock,
  Lock,
  X,
  AlertCircle,
} from 'lucide-react';

export function LandlordVerificationPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [requests, setRequests] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initiate Modal State
  const [initiateModalOpen, setInitiateModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  const [tenantId, setTenantId] = useState('usr-renter-delhi'); // Default seeded renter
  const [targetState, setTargetState] = useState('Delhi (NCT)');
  const [policeStation, setPoliceStation] = useState('Hauz Khas Police Station, New Delhi - 110016');
  const [initiating, setInitiating] = useState(false);

  // Submit Reference Modal State
  const [activeReferenceReq, setActiveReferenceReq] = useState(null);
  const [officialRefNo, setOfficialRefNo] = useState('');
  const [officialPortalUrl, setOfficialPortalUrl] = useState('');
  const [submittingRef, setSubmittingRef] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [reqRes, propRes] = await Promise.all([
        api.getUserVerifications('LANDLORD'),
        api.getLandlordListings(),
      ]);

      if (reqRes.success && reqRes.data) setRequests(reqRes.data);
      if (propRes.success && propRes.data) {
        setProperties(propRes.data);
        if (propRes.data.length > 0 && !selectedPropertyId) {
          setSelectedPropertyId(propRes.data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load verification data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleInitiate = async (e) => {
    e.preventDefault();
    if (!selectedPropertyId) return;
    setInitiating(true);

    try {
      const res = await api.initiateVerification({
        propertyId: selectedPropertyId,
        tenantId,
        targetState,
        targetPoliceStation: policeStation,
      });

      if (res.success) {
        setInitiateModalOpen(false);
        loadData();
      }
    } catch (err) {
      alert(err.message || t('landlord.errInitiateVerif'));
    } finally {
      setInitiating(false);
    }
  };

  const openReferenceModal = (req) => {
    setActiveReferenceReq(req);
    const region = LAUNCH_REGIONS.find((r) => r.name === req.targetState) || LAUNCH_REGIONS[0];
    setOfficialRefNo(req.officialReferenceNumber || '');
    setOfficialPortalUrl(req.officialPortalUrl || region.policePortalUrl);
  };

  const handleSubmitReference = async (e) => {
    e.preventDefault();
    if (!activeReferenceReq) return;
    setSubmittingRef(true);

    try {
      const res = await api.submitPoliceReference(activeReferenceReq.id, {
        officialReferenceNumber: officialRefNo,
        officialPortalUrl,
        submissionDate: new Date().toISOString().split('T')[0],
      });

      if (res.success) {
        setActiveReferenceReq(null);
        loadData();
      }
    } catch (err) {
      alert(err.message || t('landlord.errSubmitRef'));
    } finally {
      setSubmittingRef(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-graphite py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-sand">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="badge-verified text-[11px] font-semibold">{t('landlord.workspaceBadge')}</span>
              <span className="text-xs text-brass-text font-medium">{t('landlord.verifAssistBadge')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-walnut flex items-center gap-2.5">
              <ShieldCheck className="w-7 h-7 text-forest" />
              <span>{t('landlord.verifManagerTitle')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              {t('landlord.verifManagerDesc')}
            </p>
          </div>
          <button
            onClick={() => setInitiateModalOpen(true)}
            className="btn-primary text-xs flex items-center gap-2 self-start sm:self-auto cursor-pointer shadow-subtle hover:shadow-card"
          >
            <PlusCircle className="w-4 h-4 text-brass" />
            <span>{t('landlord.initiateNewBtn')}</span>
          </button>
        </div>

        {/* Requests List */}
        {loading ? (
          <div className="space-y-4">
            {[1].map((n) => (
              <div key={n} className="h-44 bg-white border border-sand animate-pulse rounded-heritage-xl" />
            ))}
          </div>
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            {requests.map((req) => (
              <div
                key={req.id}
                className="bg-white p-6 rounded-heritage-xl border border-sand shadow-card space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand pb-3">
                  <div>
                    <span className="text-[11px] font-bold text-brass-text uppercase tracking-wider block">
                      {t('landlord.dossierShortPrefix')} {req.id.slice(0, 8)} • {t('verification.jurisdictionPrefix')} {translateStateName(req.targetState, lang)}
                    </span>
                    <h3 className="text-lg font-bold font-serif text-walnut mt-0.5">
                      {req.propertyTitle} ({req.propertyLocation})
                    </h3>
                    <p className="text-xs text-muted">
                      {t('landlord.tenantPrefix')} <strong className="text-graphite font-semibold">{req.tenantName}</strong> ({req.tenantEmail}) • {t('landlord.stationPrefix')} {req.targetPoliceStation}
                    </p>
                  </div>

                  <div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${
                        req.status === 'VERIFIED'
                          ? 'bg-forest/10 text-forest border border-forest/25'
                          : req.status === 'SUBMITTED'
                          ? 'bg-forest/10 text-forest border border-forest/25'
                          : req.status === 'CONSENT_PENDING'
                          ? 'bg-terracotta/10 text-terracotta border border-terracotta/25'
                          : 'bg-ivory text-graphite border border-sand'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{t(`verification.reqStatus_${req.status}`, { defaultValue: req.status.replace('_', ' ') })}</span>
                    </span>
                  </div>
                </div>

                {/* Status Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-ivory rounded-heritage border border-sand text-xs">
                  <div>
                    <span className="text-muted block mb-0.5">{t('landlord.tenantConsentLabel')}</span>
                    <strong className={req.consentObtained ? 'text-forest font-bold' : 'text-muted'}>
                      {req.consentObtained ? `✓ ${t('landlord.recordedPrefix')} (${req.consentVersion})` : t('landlord.awaitingTenantConsent')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-muted block mb-0.5">{t('landlord.identityDocsLabel')}</span>
                    <strong className="text-graphite">{req.documents?.length > 0 ? t('landlord.encryptedFilesStored', { count: req.documents.length }) : t('landlord.pendingUpload')}</strong>
                  </div>
                  <div>
                    <span className="text-muted block mb-0.5">{t('landlord.officialPoliceRefLabel')}</span>
                    <strong className="font-mono text-forest">{req.officialReferenceNumber || t('landlord.notSubmittedYet')}</strong>
                  </div>
                </div>

                {/* Action: Enter Official Reference Number */}
                {req.consentObtained && (
                  <div className="pt-2 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <span className="text-xs text-muted">
                      {req.officialReferenceNumber
                        ? t('landlord.submittedOnPrefix', { date: formatLocalizedDate(req.submissionDate, lang) || req.submissionDate })
                        : t('landlord.consentObtainedPrompt')}
                    </span>
                    <button
                      onClick={() => openReferenceModal(req)}
                      className="btn-primary text-xs px-4 py-2 flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card self-end sm:self-auto"
                    >
                      <FileCheck2 className="w-4 h-4 text-brass" />
                      <span>{req.officialReferenceNumber ? t('landlord.updateRefBtn') : t('landlord.recordOfficialRefBtn')}</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-heritage-xl border border-sand shadow-card space-y-3.5">
            <ShieldCheck className="w-12 h-12 text-brass mx-auto" />
            <h2 className="text-base font-bold font-serif text-walnut">{t('landlord.noDossiersTitle')}</h2>
            <p className="text-xs sm:text-sm text-muted max-w-sm mx-auto">
              {t('landlord.noDossiersDesc')}
            </p>
            <button
              onClick={() => setInitiateModalOpen(true)}
              className="btn-primary text-xs mt-2 inline-flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card"
            >
              <PlusCircle className="w-4 h-4 text-brass" />
              <span>{t('landlord.initiateVerifBtn')}</span>
            </button>
          </div>
        )}

        {/* Initiate Verification Modal */}
        {initiateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deepGreen/70 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-sand space-y-4">
              <h2 className="text-lg font-bold font-serif text-walnut">{t('landlord.initiateModalTitle')}</h2>
              <form onSubmit={handleInitiate} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.selectPropertyReqLabel')}</label>
                  <select
                    required
                    value={selectedPropertyId}
                    onChange={(e) => setSelectedPropertyId(e.target.value)}
                    className="input-heritage text-xs cursor-pointer"
                  >
                    <option value="">{t('landlord.selectPropertyOption')}</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.location?.locality})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.tenantIdEmailReqLabel')}</label>
                  <input
                    type="text"
                    required
                    value={tenantId}
                    onChange={(e) => setTenantId(e.target.value)}
                    className="input-heritage text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.stateJurisdictionReqLabel')}</label>
                  <select
                    value={targetState}
                    onChange={(e) => setTargetState(e.target.value)}
                    className="input-heritage text-xs cursor-pointer"
                  >
                    {LAUNCH_REGIONS.map((r) => (
                      <option key={r.code} value={r.name}>{translateStateName(r.name, lang)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('landlord.localPoliceStationReqLabel')}</label>
                  <input
                    type="text"
                    required
                    placeholder="Hauz Khas Police Station, New Delhi - 110016"
                    value={policeStation}
                    onChange={(e) => setPoliceStation(e.target.value)}
                    className="input-heritage text-sm"
                  />
                </div>

                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setInitiateModalOpen(false)}
                    className="btn-secondary flex-1 text-xs cursor-pointer"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={initiating}
                    className="btn-primary flex-1 text-xs cursor-pointer disabled:opacity-50"
                  >
                    {initiating ? t('landlord.initiatingBtn') : t('landlord.sendRequestTenantBtn')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Record Reference Modal */}
        {activeReferenceReq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deepGreen/70 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-sand space-y-4">
              <h2 className="text-lg font-bold font-serif text-walnut">{t('landlord.recordModalTitle')}</h2>
              <p className="text-xs text-muted">
                {t('landlord.recordModalDesc')}
              </p>
              <form onSubmit={handleSubmitReference} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">
                    {t('landlord.officialRefNoReqLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="DL-POL-VER-2026-88941"
                    value={officialRefNo}
                    onChange={(e) => setOfficialRefNo(e.target.value)}
                    className="input-heritage text-sm font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">
                    {t('landlord.officialPortalUrlReqLabel')}
                  </label>
                  <input
                    type="url"
                    required
                    value={officialPortalUrl}
                    onChange={(e) => setOfficialPortalUrl(e.target.value)}
                    className="input-heritage text-xs"
                  />
                </div>

                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setActiveReferenceReq(null)}
                    className="btn-secondary flex-1 text-xs cursor-pointer"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={submittingRef}
                    className="btn-primary flex-1 text-xs cursor-pointer disabled:opacity-50"
                  >
                    {submittingRef ? t('landlord.savingBtn') : t('landlord.confirmSubmissionBtn')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LandlordVerificationPage;
