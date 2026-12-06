import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { translateStateName } from '../../i18n/propertyTranslator';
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
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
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
      alert(t('verification.errConsentCheckbox'));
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
      alert(err.message || t('verification.errConsentRecord'));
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
      alert(err.message || t('verification.errUploadDoc'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory text-graphite py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Page Header */}
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="badge-verified text-[11px] font-semibold">{t('verification.dpdpBadge')}</span>
            <span className="text-xs text-brass-text font-medium">{t('verification.workflowBadge')}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-forest" />
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-walnut">
              {t('verification.portalHeading')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-muted mt-1">
            {t('verification.portalSubheading')}
          </p>
        </div>

        {/* DPDP Legal Honesty Notice Card */}
        <div className="bg-white border border-sand p-6 rounded-heritage-xl shadow-card space-y-4">
          <div className="flex items-center gap-2 text-graphite font-bold text-sm">
            <Lock className="w-4 h-4 text-brass" />
            <span className="font-serif text-base text-walnut">{t('verification.safeguardsTitle')}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs text-graphite leading-relaxed">
            <div className="p-4 bg-ivory rounded-heritage border border-sand/80">
              <strong className="block text-walnut font-bold mb-1">{t('verification.purposeTitle')}</strong>
              {t('verification.purposeDesc')}
            </div>
            <div className="p-4 bg-ivory rounded-heritage border border-sand/80">
              <strong className="block text-walnut font-bold mb-1">{t('verification.maskingTitle')}</strong>
              {t('verification.maskingDesc')}
            </div>
            <div className="p-4 bg-ivory rounded-heritage border border-sand/80">
              <strong className="block text-walnut font-bold mb-1">{t('verification.authorityTitle')}</strong>
              {t('verification.authorityDesc')}
            </div>
          </div>
        </div>

        {/* Verification Requests List */}
        <div className="space-y-6">
          <h2 className="text-lg font-bold font-serif text-walnut">{t('verification.myDossiers')}</h2>

          {loading ? (
            <div className="space-y-4">
              {[1].map((n) => (
                <div key={n} className="h-44 bg-white border border-sand animate-pulse rounded-heritage-xl" />
              ))}
            </div>
          ) : requests.length > 0 ? (
            <div className="space-y-6">
              {requests.map((req) => (
                <div
                  key={req.id}
                  className="bg-white p-6 rounded-heritage-xl border border-sand shadow-card space-y-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand pb-4">
                    <div>
                      <span className="text-[11px] font-bold text-brass-text uppercase tracking-wider block">
                        {t('verification.dossierIdPrefix')} {req.id.slice(0, 8)} • {t('verification.jurisdictionPrefix')} {translateStateName(req.targetState, lang)}
                      </span>
                      <h3 className="text-lg font-bold font-serif text-walnut mt-0.5">
                        {req.propertyTitle} ({req.propertyLocation})
                      </h3>
                      <p className="text-xs text-muted">
                        {t('renter.landlordPrefix')} {req.landlordName} • {t('verification.policeStationPrefix')} {req.targetPoliceStation}
                      </p>
                    </div>

                    {/* Honest Status Badge */}
                    <div>
                      <span
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 ${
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
                        <span>{t('renter.statusPrefix')} {t(`verification.reqStatus_${req.status}`, { defaultValue: req.status.replace('_', ' ') })}</span>
                      </span>
                    </div>
                  </div>

                  {/* Workflow Progress Steps */}
                  <div className="p-4 bg-ivory rounded-heritage border border-sand">
                    <p className="text-xs font-bold text-graphite mb-3 uppercase tracking-wider">{t('verification.progressTitle')}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                      <div className={`p-2.5 rounded-heritage border transition-colors ${req.consentObtained ? 'bg-forest/10 text-forest border-forest/30 font-bold' : 'bg-white text-muted border-sand'}`}>
                        {req.consentObtained ? '✓' : '1.'} {t('verification.stepConsent')}
                      </div>
                      <div className={`p-2.5 rounded-heritage border transition-colors ${req.documents?.length > 0 ? 'bg-forest/10 text-forest border-forest/30 font-bold' : 'bg-white text-muted border-sand'}`}>
                        {req.documents?.length > 0 ? '✓' : '2.'} {t('verification.stepEncryptedId')}
                      </div>
                      <div className={`p-2.5 rounded-heritage border transition-colors ${req.officialReferenceNumber ? 'bg-forest/10 text-forest border-forest/30 font-bold' : 'bg-white text-muted border-sand'}`}>
                        {req.officialReferenceNumber ? '✓' : '3.'} {t('verification.stepLandlordSub')}
                      </div>
                      <div className={`p-2.5 rounded-heritage border transition-colors ${req.status === 'VERIFIED' ? 'bg-forest/10 text-forest border-forest/30 font-bold' : 'bg-white text-muted border-sand'}`}>
                        {req.status === 'VERIFIED' ? '✓' : '4.'} {t('verification.stepPoliceOutcome')}
                      </div>
                    </div>
                  </div>

                  {/* Official Reference & State Portal Details */}
                  {req.officialReferenceNumber && (
                    <div className="p-4 bg-forest/5 border border-forest/20 rounded-heritage text-xs space-y-1.5">
                      <p className="font-bold text-graphite">{t('verification.officialRefTitle')}</p>
                      <p className="text-graphite">
                        {t('verification.ackRefLabel')} <strong className="font-mono text-sm text-forest">{req.officialReferenceNumber}</strong>
                      </p>
                      <p className="text-muted">
                        {t('verification.portalLabel')} {req.portalName} ({req.officialPortalUrl})
                      </p>
                      <a
                        href={req.officialPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-bold text-forest hover:text-forest-deep transition-colors mt-1"
                      >
                        <span>{t('verification.checkStatePortal')}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                  {/* Step Actions: Give Consent or Upload Documents */}
                  {req.status === 'CONSENT_PENDING' && (
                    <div className="pt-2">
                      <button
                        onClick={() => setActiveConsentId(req.id)}
                        className="btn-primary text-xs px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card"
                      >
                        <Lock className="w-4 h-4 text-brass" />
                        <span>{t('verification.reviewGrantConsentBtn')}</span>
                      </button>
                    </div>
                  )}

                  {req.status === 'DOCUMENTS_PENDING' && (
                    <div className="pt-2">
                      <button
                        onClick={() => setActiveUploadId(req.id)}
                        className="btn-primary text-xs px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card"
                      >
                        <Upload className="w-4 h-4 text-brass" />
                        <span>{t('verification.uploadMaskedIdBtn')}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-heritage-xl border border-sand shadow-card space-y-3">
              <ShieldCheck className="w-12 h-12 text-brass mx-auto" />
              <h3 className="text-base font-bold font-serif text-walnut">{t('verification.noPendingTitle')}</h3>
              <p className="text-xs text-muted max-w-sm mx-auto">
                {t('verification.noPendingDesc')}
              </p>
            </div>
          )}
        </div>

        {/* Informed Consent Modal */}
        {activeConsentId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deepGreen/70 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-heritage-xl max-w-lg w-full p-6 shadow-modal border border-sand space-y-4">
              <div className="flex items-center gap-2 text-graphite">
                <Lock className="w-5 h-5 text-forest" />
                <h2 className="text-lg font-bold font-serif text-walnut">{t('verification.consentModalTitle')}</h2>
              </div>

              <div className="p-4 bg-ivory rounded-heritage border border-sand text-xs leading-relaxed text-graphite max-h-60 overflow-y-auto space-y-2">
                <p className="font-bold">{t('verification.consentNoticeHeading')}</p>
                <p>
                  {t('verification.consentNoticeP1')}
                </p>
                <p>
                  <strong>{t('verification.consentRetentionPrefix')}</strong> {t('verification.consentRetentionBody')}
                </p>
                <p>
                  <strong>{t('verification.consentWithdrawPrefix')}</strong> {t('verification.consentWithdrawBody')}
                </p>
              </div>

              <div className="flex items-start gap-2.5 pt-2">
                <input
                  type="checkbox"
                  id="consentCheck"
                  checked={agreeConsent}
                  onChange={(e) => setAgreeConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded text-forest focus:ring-forest border-sand cursor-pointer"
                />
                <label htmlFor="consentCheck" className="text-xs text-graphite font-medium cursor-pointer">
                  {t('verification.consentCheckboxLabel')}
                </label>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveConsentId(null)}
                  className="btn-secondary flex-1 text-xs cursor-pointer"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="button"
                  disabled={consentSubmitting || !agreeConsent}
                  onClick={() => handleGrantConsent(activeConsentId)}
                  className="btn-primary flex-1 text-xs cursor-pointer disabled:opacity-50"
                >
                  {consentSubmitting ? t('verification.recordingConsent') : t('verification.confirmSignConsent')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Document Upload Modal */}
        {activeUploadId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deepGreen/70 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-sand space-y-4">
              <h2 className="text-lg font-bold font-serif text-walnut">{t('verification.uploadModalTitle')}</h2>
              <form onSubmit={handleUploadDoc} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('verification.docTypeLabel')}</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="input-heritage text-xs cursor-pointer"
                  >
                    <option value="AADHAAR_MASKED">{t('verification.docAadhaar')}</option>
                    <option value="VOTER_ID">{t('verification.docVoterId')}</option>
                    <option value="PASSPORT">{t('verification.docPassport')}</option>
                    <option value="EMPLOYMENT_ID">{t('verification.docEmployeeId')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">
                    {t('verification.idNumberLabel')}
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
                  <label className="block text-xs font-semibold text-graphite mb-1">
                    {t('verification.docFileLabel')}
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="w-full text-xs text-muted file:mr-4 file:py-2 file:px-4 file:rounded-heritage file:border-0 file:text-xs file:font-semibold file:bg-forest file:text-ivory hover:file:bg-forest-deep cursor-pointer"
                  />
                </div>

                <div className="flex gap-2.5 pt-3">
                  <button
                    type="button"
                    onClick={() => setActiveUploadId(null)}
                    className="btn-secondary flex-1 text-xs cursor-pointer"
                  >
                    {t('common.cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={uploading || !idNumber.trim()}
                    className="btn-primary flex-1 text-xs cursor-pointer disabled:opacity-50"
                  >
                    {uploading ? t('verification.encryptingSaving') : t('verification.saveEncryptBtn')}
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

export default RenterVerificationPage;
