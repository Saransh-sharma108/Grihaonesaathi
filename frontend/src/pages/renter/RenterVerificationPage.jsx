import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import {
  ShieldCheck,
  Lock,
  FileText,
  Upload,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Clock,
  Info,
} from 'lucide-react';

export function RenterVerificationPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeConsentId, setActiveConsentId] = useState(null);
  const [consentVersion] = useState('DPDP-2023-V1.2');
  const [agreeConsent, setAgreeConsent] = useState(false);
  const [consentSubmitting, setConsentSubmitting] = useState(false);

  // Document Upload State
  const [activeUploadId, setActiveUploadId] = useState(null);
  const [docType, setDocType] = useState('AADHAAR_MASKED');
  const [idNumber, setIdNumber] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const res = await api.getUserVerifications('RENTER');
      if (res.success && res.data) {
        setRequests(res.data);
      }
    } catch (err) {
      console.error('Failed to load verification requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleGrantConsent = async (id) => {
    if (!agreeConsent) {
      alert('You must check the informed consent box to proceed.');
      return;
    }
    setConsentSubmitting(true);
    try {
      const res = await api.grantConsent(id, {
        consentGiven: true,
        consentVersion,
      });
      if (res.success) {
        setActiveConsentId(null);
        setAgreeConsent(false);
        loadRequests();
      }
    } catch (err) {
      alert(err.message || 'Failed to record consent.');
    } finally {
      setConsentSubmitting(false);
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!activeUploadId) return;
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('documentType', docType);
      formData.append('identifier', idNumber);
      if (file) formData.append('document', file);

      const res = await api.uploadVerificationDocument(activeUploadId, formData);
      if (res.success) {
        setActiveUploadId(null);
        setIdNumber('');
        setFile(null);
        loadRequests();
      }
    } catch (err) {
      alert(err.message || 'Failed to upload document.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="badge-burgundy text-[11px]">DPDP Act 2023 Compliant</span>
          <span className="text-xs text-brass-text font-semibold">Official State Police Workflow</span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-7 h-7 text-olive" />
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
            Tenant Police Verification Portal
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
          Compliant with the Digital Personal Data Protection (DPDP) Act 2023 and official State Police procedures across North India
        </p>
      </div>

      {/* DPDP Legal Honesty Notice Card */}
      <div className="bg-ivory border border-brass/50 p-5 rounded-heritage-xl shadow-subtle space-y-3 bg-jali">
        <div className="flex items-center gap-2 text-walnut font-bold text-sm">
          <Lock className="w-4 h-4 text-brass" />
          <span>DPDP Act 2023 & Aadhaar Privacy Safeguards</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-charcoal leading-relaxed">
          <div className="p-3 bg-white rounded-heritage border border-softstone">
            <strong className="block text-walnut mb-1">1. Purpose Limitation</strong>
            Identity proofs are collected strictly for authorized police verification submissions and are never shared with third-party advertisers.
          </div>
          <div className="p-3 bg-white rounded-heritage border border-softstone">
            <strong className="block text-walnut mb-1">2. Aadhaar Number Masking</strong>
            In accordance with UIDAI regulations, full 12-digit Aadhaar numbers are never stored in plaintext. Only masked copies (XXXX-XXXX-1234) are accepted.
          </div>
          <div className="p-3 bg-white rounded-heritage border border-softstone">
            <strong className="block text-walnut mb-1">3. Official Verification Authority</strong>
            Griha Saathi assists in preparing and tracking your dossier. Official verification certificates are issued exclusively by the respective state police departments.
          </div>
        </div>
      </div>

      {/* Verification Requests List */}
      <div className="space-y-6">
        <h2 className="text-lg font-bold text-forest">My Verification Dossiers</h2>

        {loading ? (
          <div className="space-y-4">
            {[1].map((n) => (
              <div key={n} className="h-44 bg-softgrey animate-pulse rounded-heritage-lg" />
            ))}
          </div>
        ) : requests.length > 0 ? (
          <div className="space-y-6">
            {requests.map((req) => (
              <div
                key={req.id}
                className="bg-white p-6 rounded-heritage-xl border border-softgrey-border shadow-card space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-softgrey-border pb-3">
                  <div>
                    <span className="text-[11px] font-bold text-emerald uppercase tracking-wider">
                      Dossier ID: {req.id.slice(0, 8)} • Jurisdiction: {req.targetState}
                    </span>
                    <h3 className="text-lg font-bold text-forest mt-0.5">
                      {req.propertyTitle} ({req.propertyLocation})
                    </h3>
                    <p className="text-xs text-charcoal-muted">
                      Landlord: {req.landlordName} • Police Station: {req.targetPoliceStation}
                    </p>
                  </div>

                  {/* Honest Status Badge */}
                  <div>
                    <span
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${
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
                      <span>Status: {req.status.replace('_', ' ')}</span>
                    </span>
                  </div>
                </div>

                {/* Workflow Progress Steps */}
                <div className="p-4 bg-ivory rounded-heritage">
                  <p className="text-xs font-bold text-forest mb-3">Verification Lifecycle Progress:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                    <div className={`p-2.5 rounded-heritage border ${req.consentObtained ? 'bg-semantic-success-bg text-semantic-success border-semantic-success/30 font-bold' : 'bg-white text-charcoal border-softgrey-border'}`}>
                      {req.consentObtained ? '✓' : '1.'} Informed Consent
                    </div>
                    <div className={`p-2.5 rounded-heritage border ${req.documents.length > 0 ? 'bg-semantic-success-bg text-semantic-success border-semantic-success/30 font-bold' : 'bg-white text-charcoal border-softgrey-border'}`}>
                      {req.documents.length > 0 ? '✓' : '2.'} ID Document Encrypted
                    </div>
                    <div className={`p-2.5 rounded-heritage border ${req.officialReferenceNumber ? 'bg-semantic-success-bg text-semantic-success border-semantic-success/30 font-bold' : 'bg-white text-charcoal border-softgrey-border'}`}>
                      {req.officialReferenceNumber ? '✓' : '3.'} Landlord Submission
                    </div>
                    <div className={`p-2.5 rounded-heritage border ${req.status === 'VERIFIED' ? 'bg-semantic-success-bg text-semantic-success border-semantic-success/30 font-bold' : 'bg-white text-charcoal border-softgrey-border'}`}>
                      {req.status === 'VERIFIED' ? '✓' : '4.'} Police Outcome
                    </div>
                  </div>
                </div>

                {/* Official Reference & State Portal Details */}
                {req.officialReferenceNumber && (
                  <div className="p-3.5 bg-emerald/10 border border-emerald/20 rounded-heritage text-xs space-y-1">
                    <p className="font-bold text-forest">Official State Police Portal Reference:</p>
                    <p className="text-charcoal">
                      Acknowledgement / Reference Number: <strong className="font-mono text-sm">{req.officialReferenceNumber}</strong>
                    </p>
                    <p className="text-charcoal-muted">
                      Portal: {req.portalName} ({req.officialPortalUrl})
                    </p>
                    <a
                      href={req.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-emerald hover:underline mt-1"
                    >
                      <span>Check Status on State Police Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                {/* Step Actions: Give Consent or Upload Documents */}
                {req.status === 'CONSENT_PENDING' && (
                  <div className="pt-2">
                    <button
                      onClick={() => setActiveConsentId(req.id)}
                      className="btn-gold text-xs px-5 py-2.5 flex items-center gap-1.5"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Review & Grant DPDP Informed Consent</span>
                    </button>
                  </div>
                )}

                {req.status === 'DOCUMENTS_PENDING' && (
                  <div className="pt-2">
                    <button
                      onClick={() => setActiveUploadId(req.id)}
                      className="btn-primary text-xs px-5 py-2.5 flex items-center gap-1.5"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Masked Identity Proof</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-heritage-lg border border-softgrey-border">
            <ShieldCheck className="w-12 h-12 text-charcoal-muted mx-auto mb-3" />
            <h3 className="text-base font-bold text-forest">No verification requests pending</h3>
            <p className="text-xs text-charcoal-muted mt-1">
              When a landlord initiates police verification for a tenancy, your consent and dossier review will appear here.
            </p>
          </div>
        )}
      </div>

      {/* Informed Consent Modal */}
      {activeConsentId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-heritage-xl max-w-lg w-full p-6 shadow-modal border border-softgrey-border space-y-4">
            <div className="flex items-center gap-2 text-forest">
              <Lock className="w-5 h-5 text-emerald" />
              <h2 className="text-lg font-bold">DPDP Act 2023 Informed Consent</h2>
            </div>

            <div className="p-4 bg-ivory rounded-heritage border border-softgrey-border text-xs leading-relaxed text-charcoal max-h-60 overflow-y-auto space-y-2">
              <p className="font-bold">Notice under Digital Personal Data Protection Act, 2023:</p>
              <p>
                You are providing informed consent for Griha Saathi to process your identity proof (Masked Aadhaar / Voter ID / Passport) solely for the purpose of generating an assisted tenant police verification dossier for submission to the local Police Station / State Police Portal.
              </p>
              <p>
                <strong>Data Retention:</strong> Encrypted files are stored with AES-256 envelope encryption and automatically scheduled for retention expiration after 365 days unless legally extended.
              </p>
              <p>
                <strong>Right to Withdraw:</strong> You maintain the right to withdraw this consent at any time prior to formal submission to state police authorities.
              </p>
            </div>

            <div className="flex items-start gap-2 pt-2">
              <input
                type="checkbox"
                id="consentCheck"
                checked={agreeConsent}
                onChange={(e) => setAgreeConsent(e.target.checked)}
                className="mt-1 h-4 w-4 rounded text-forest focus:ring-emerald border-softgrey-border"
              />
              <label htmlFor="consentCheck" className="text-xs text-charcoal font-semibold">
                I have read the notice and grant explicit informed consent for tenant verification dossier generation.
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveConsentId(null)}
                className="btn-secondary flex-1 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={consentSubmitting || !agreeConsent}
                onClick={() => handleGrantConsent(activeConsentId)}
                className="btn-primary flex-1 text-xs"
              >
                {consentSubmitting ? 'Recording Consent...' : 'Confirm & Sign Consent'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Upload Modal */}
      {activeUploadId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-softgrey-border space-y-4">
            <h2 className="text-lg font-bold text-forest">Upload Masked Identity Proof</h2>
            <form onSubmit={handleUploadDoc} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Document Type *</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="input-heritage text-xs"
                >
                  <option value="AADHAAR_MASKED">Masked Aadhaar (Only last 4 digits visible)</option>
                  <option value="VOTER_ID">Election Voter ID Card</option>
                  <option value="PASSPORT">Passport Copy</option>
                  <option value="EMPLOYMENT_ID">Corporate / Government Employee ID</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  ID Number (e.g. XXXX-XXXX-4921) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="XXXX-XXXX-1234"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  className="input-heritage text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Document File (PDF / JPEG)
                </label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full text-xs text-charcoal-muted file:mr-4 file:py-2 file:px-4 file:rounded-heritage file:border-0 file:text-xs file:font-semibold file:bg-forest file:text-gold hover:file:bg-forest-light"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveUploadId(null)}
                  className="btn-secondary flex-1 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !idNumber.trim()}
                  className="btn-primary flex-1 text-xs"
                >
                  {uploading ? 'Encrypting & Saving...' : 'Save & Encrypt File'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default RenterVerificationPage;

