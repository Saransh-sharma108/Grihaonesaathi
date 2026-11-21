import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { LAUNCH_REGIONS } from '../../constants/regions';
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
      alert(err.message || 'Failed to initiate verification.');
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
      alert(err.message || 'Failed to submit official reference.');
    } finally {
      setSubmittingRef(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-softstone">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Landlord Workspace</span>
            <span className="text-xs text-brass-text font-semibold">Police Verification Assistance</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-walnut flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-olive" />
            <span>Tenant Police Verification Manager</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Initiate DPDP-compliant verification requests, track tenant consent, and submit official state portal references
          </p>
        </div>
        <button
          onClick={() => setInitiateModalOpen(true)}
          className="btn-primary text-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4 text-brass" />
          <span>Initiate New Tenant Verification</span>
        </button>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="space-y-4">
          {[1].map((n) => (
            <div key={n} className="h-44 bg-softgrey animate-pulse rounded-heritage-lg" />
          ))}
        </div>
      ) : requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-white p-6 rounded-heritage-xl border border-softgrey-border shadow-card space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-softgrey-border pb-3">
                <div>
                  <span className="text-[11px] font-bold text-emerald uppercase tracking-wider">
                    Dossier: {req.id.slice(0, 8)} • Jurisdiction: {req.targetState}
                  </span>
                  <h3 className="text-lg font-bold text-forest">
                    {req.propertyTitle} ({req.propertyLocation})
                  </h3>
                  <p className="text-xs text-charcoal-muted">
                    Tenant: <strong>{req.tenantName}</strong> ({req.tenantEmail}) • Station: {req.targetPoliceStation}
                  </p>
                </div>

                <div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1 ${
                      req.status === 'VERIFIED'
                        ? 'bg-semantic-success-bg text-semantic-success border border-semantic-success/20'
                        : req.status === 'SUBMITTED'
                        ? 'bg-semantic-info-bg text-semantic-info border border-semantic-info/20'
                        : req.status === 'CONSENT_PENDING'
                        ? 'bg-semantic-warning-bg text-semantic-warning border border-semantic-warning/20'
                        : 'bg-ivory text-charcoal border border-softgrey-border'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{req.status.replace('_', ' ')}</span>
                  </span>
                </div>
              </div>

              {/* Status Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-ivory rounded-heritage text-xs">
                <div>
                  <span className="text-charcoal-muted block">Tenant Consent</span>
                  <strong className={req.consentObtained ? 'text-semantic-success' : 'text-charcoal-muted'}>
                    {req.consentObtained ? `✓ Recorded (${req.consentVersion})` : 'Awaiting Tenant Consent'}
                  </strong>
                </div>
                <div>
                  <span className="text-charcoal-muted block">Identity Documents</span>
                  <strong>{req.documents.length > 0 ? `${req.documents.length} Encrypted File(s) Stored` : 'Pending Upload'}</strong>
                </div>
                <div>
                  <span className="text-charcoal-muted block">Official Police Reference</span>
                  <strong className="font-mono">{req.officialReferenceNumber || 'Not submitted yet'}</strong>
                </div>
              </div>

              {/* Action: Enter Official Reference Number */}
              {req.consentObtained && (
                <div className="pt-2 flex justify-between items-center">
                  <span className="text-xs text-charcoal-muted">
                    {req.officialReferenceNumber
                      ? `Submitted on ${req.submissionDate}`
                      : 'Tenant consent obtained. Submit to state police portal and enter acknowledgement.'}
                  </span>
                  <button
                    onClick={() => openReferenceModal(req)}
                    className="btn-gold text-xs px-4 py-2 flex items-center gap-1.5"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    <span>{req.officialReferenceNumber ? 'Update Reference Number' : 'Record Official Police Reference'}</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softgrey-border">
          <ShieldCheck className="w-12 h-12 text-charcoal-muted mx-auto mb-3" />
          <h2 className="text-base font-bold text-forest">No verification dossiers initiated</h2>
          <p className="text-xs text-charcoal-muted mt-1">
            Initiate a DPDP-compliant verification request for any of your rental properties.
          </p>
          <button
            onClick={() => setInitiateModalOpen(true)}
            className="btn-primary text-xs mt-4 inline-flex items-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Initiate Verification</span>
          </button>
        </div>
      )}

      {/* Initiate Verification Modal */}
      {initiateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-softgrey-border space-y-4">
            <h2 className="text-lg font-bold text-forest">Initiate Tenant Police Verification</h2>
            <form onSubmit={handleInitiate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Select Property *</label>
                <select
                  required
                  value={selectedPropertyId}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="input-heritage text-xs"
                >
                  <option value="">Select Property</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.location.locality})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Tenant User ID / Email *</label>
                <input
                  type="text"
                  required
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">State Jurisdiction *</label>
                <select
                  value={targetState}
                  onChange={(e) => setTargetState(e.target.value)}
                  className="input-heritage text-xs"
                >
                  {LAUNCH_REGIONS.map((r) => (
                    <option key={r.code} value={r.name}>{r.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Local Police Station *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Hauz Khas Police Station, New Delhi - 110016"
                  value={policeStation}
                  onChange={(e) => setPoliceStation(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setInitiateModalOpen(false)}
                  className="btn-secondary flex-1 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={initiating}
                  className="btn-primary flex-1 text-xs"
                >
                  {initiating ? 'Initiating...' : 'Send Request to Tenant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Reference Modal */}
      {activeReferenceReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-softgrey-border space-y-4">
            <h2 className="text-lg font-bold text-forest">Record Official Submission</h2>
            <p className="text-xs text-charcoal-muted">
              Submit your verification dossier through the official portal and input the acknowledgement details below.
            </p>
            <form onSubmit={handleSubmitReference} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Official Police Reference / Acknowledgement Number *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DL-POL-VER-2026-88941"
                  value={officialRefNo}
                  onChange={(e) => setOfficialRefNo(e.target.value)}
                  className="input-heritage text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Official Police Portal Link *
                </label>
                <input
                  type="url"
                  required
                  value={officialPortalUrl}
                  onChange={(e) => setOfficialPortalUrl(e.target.value)}
                  className="input-heritage text-xs"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveReferenceReq(null)}
                  className="btn-secondary flex-1 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRef}
                  className="btn-primary flex-1 text-xs"
                >
                  {submittingRef ? 'Saving...' : 'Confirm Submission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default LandlordVerificationPage;

