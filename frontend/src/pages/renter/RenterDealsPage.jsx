import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { FileCheck2, FileText, Download, ShieldCheck, ExternalLink, X, Building, CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../constants/theme';
import {
  translateCategory,
  translateStateName,
  formatLocalizedDate,
} from '../../i18n/propertyTranslator';

export function RenterDealsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDraft, setActiveDraft] = useState(null);
  const [loadingDraft, setLoadingDraft] = useState(false);

  const loadDeals = async () => {
    try {
      setLoading(true);
      const res = await api.getUserDeals('RENTER');
      if (res.success && res.data) {
        setDeals(res.data);
      }
    } catch (err) {
      console.error('Failed to load deals:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals();
  }, []);

  const viewAgreementDraft = async (dealId) => {
    setLoadingDraft(true);
    try {
      const res = await api.getAgreementDraft(dealId);
      if (res.success && res.data) {
        setActiveDraft(res.data);
      }
    } catch (err) {
      alert(err.message || t('renter.errDraftFailed'));
    } finally {
      setLoadingDraft(false);
    }
  };

  // Honest step tracking pipeline
  const dealStages = [
    { id: 'AGREED', label: t('renter.stageAgreed') },
    { id: 'DRAFT', label: t('renter.stageDraft') },
    { id: 'SIGNATURES', label: t('renter.stageSignatures') },
    { id: 'EXECUTED', label: t('renter.stageExecuted') },
    { id: 'ACTIVE', label: t('renter.stageActive') },
  ];

  return (
    <div className="min-h-screen bg-ivory text-graphite py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-sand">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="badge-verified text-[11px] font-semibold">{t('renter.dealsBadge')}</span>
              <span className="text-xs text-brass-text font-medium">{t('renter.dealsSubBadge')}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2.5">
              <FileCheck2 className="w-7 h-7 text-forest" />
              <span>{t('renter.dealsHeading')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              {t('renter.dealsDesc')}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-44 bg-white rounded-heritage-xl border border-sand animate-pulse" />
            ))}
          </div>
        ) : deals.length > 0 ? (
          <div className="space-y-6">
            {deals.map((deal) => (
              <div key={deal.id} className="bg-white p-6 rounded-heritage-xl border border-sand shadow-card space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sand pb-4">
                  <div>
                    <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">
                      {t('renter.dealReferencePrefix')} GSA-DEAL-{deal.id.slice(0, 8).toUpperCase()}
                    </span>
                    <h3 className="font-serif font-bold text-lg text-walnut">
                      {deal.propertyTitle} ({translateCategory(deal.propertyCategory, lang)})
                    </h3>
                    <p className="text-xs text-muted">
                      {deal.location?.exactAddress}, {deal.location?.locality}, {deal.location?.city}, {translateStateName(deal.location?.state, lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge-verified font-bold uppercase tracking-wider text-[11px]">
                      {t('renter.termsAgreedBadge')}
                    </span>
                  </div>
                </div>

                {/* Step Tracker */}
                <div className="py-2">
                  <p className="text-[11px] font-bold text-muted uppercase tracking-wider mb-2">{t('renter.dealProgressStage')}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {dealStages.map((stage, idx) => {
                      const isCompleted = idx === 0; // Currently 'Terms Agreed' is established
                      const isCurrent = idx === 1; // Draft agreement ready
                      return (
                        <div
                          key={stage.id}
                          className={`p-2.5 rounded-heritage border text-xs text-center flex flex-col items-center justify-center gap-1 transition-all ${
                            isCompleted
                              ? 'bg-forest/10 border-forest/30 text-forest font-bold'
                              : isCurrent
                              ? 'bg-forest/10 border-forest/30 text-forest font-bold ring-1 ring-forest/20'
                              : 'bg-ivory/60 border-sand text-muted opacity-60'
                          }`}
                        >
                          <span className="text-[10px] font-semibold">{idx + 1}.</span>
                          <span>{stage.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Snapshot Terms */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-ivory rounded-heritage text-xs border border-sand">
                  <div>
                    <span className="text-muted block">{t('renter.agreedMonthlyRent')}</span>
                    <span className="text-base font-bold text-forest tabular-nums">
                      {formatINR(deal.agreedRentRupees)} {t('property.perMonth')}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted block">{t('property.deposit')}</span>
                    <span className="text-sm font-semibold text-graphite tabular-nums">
                      {formatINR(deal.agreedDepositRupees)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted block">{t('renter.agreedMoveIn')}</span>
                    <span className="text-sm font-semibold text-graphite">{formatLocalizedDate(deal.moveInDate, lang) || deal.moveInDate}</span>
                  </div>
                  <div>
                    <span className="text-muted block">{t('renter.landlordContact')}</span>
                    <span className="text-xs font-semibold text-graphite">
                      {deal.landlordName}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted">{t('renter.policeVerificationLabel')}</span>
                    <Link
                      to="/renter/verification"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:text-forest-deep transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-forest" />
                      <span>{t('renter.statusPrefix')} {t(`verification.reqStatus_${deal.verificationStatus}`, { defaultValue: deal.verificationStatus })}</span>
                    </Link>
                  </div>

                  <button
                    onClick={() => viewAgreementDraft(deal.id)}
                    disabled={loadingDraft}
                    className="btn-primary text-xs px-4 py-2 flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card"
                  >
                    <FileText className="w-4 h-4 text-brass" />
                    <span>{loadingDraft ? t('renter.generatingDraft') : t('renter.viewDraftLeaseBtn')}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-heritage-xl border border-sand space-y-4 shadow-card">
            <Building className="w-12 h-12 text-brass mx-auto" />
            <h2 className="font-serif text-lg font-bold text-walnut">{t('renter.noDealsTitle')}</h2>
            <p className="text-xs sm:text-sm text-muted max-w-sm mx-auto leading-relaxed">
              {t('renter.noDealsDesc')}
            </p>
            <Link to="/renter/negotiations" className="btn-primary text-xs inline-flex mt-2 cursor-pointer shadow-subtle hover:shadow-card">
              {t('renter.reviewActiveNegs')}
            </Link>
          </div>
        )}

        {/* Draft Agreement Modal with Watermark */}
        {activeDraft && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deepGreen/70 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-heritage-xl max-w-3xl w-full max-h-[90vh] flex flex-col p-6 shadow-modal border border-brass/40 relative">
              <button
                onClick={() => setActiveDraft(null)}
                className="absolute top-4 right-4 text-muted hover:text-walnut p-2 rounded-heritage min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors cursor-pointer"
                aria-label={t('common.close')}
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-forest" />
                <h2 className="font-serif text-lg font-bold text-walnut">{t('renter.draftModalTitle')}</h2>
              </div>

              {/* State Stamp Duty & Legal Guidance Callout */}
              <div className="p-3 bg-ivory rounded-heritage border border-sand text-xs text-graphite space-y-1 mb-3">
                <p>
                  <strong className="text-graphite font-bold">{t('renter.stateJurisdiction')}</strong> {translateStateName(activeDraft.state, lang)}
                </p>
                <p>
                  <strong className="text-graphite font-bold">{t('renter.stampDutyGuidance')}</strong> {activeDraft.stampDutyGuidance}
                </p>
                <p className="text-muted">
                  {activeDraft.registrationGuidance}
                </p>
              </div>

              {/* Document Content View with Watermark */}
              <div className="relative flex-1 overflow-y-auto p-4 bg-ivory/50 rounded-heritage border border-sand font-mono text-xs whitespace-pre-wrap leading-relaxed text-graphite">
                {/* Draft Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 rotate-[-25deg]">
                  <span className="font-serif text-6xl font-bold uppercase text-graphite">{t('renter.legalDraftWatermark')}</span>
                </div>
                <div className="relative z-10">
                  {activeDraft.draftContent}
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-muted">
                <span className="max-w-md">{activeDraft.disclaimer}</span>
                <button
                  onClick={() => {
                    const blob = new Blob([activeDraft.draftContent], { type: 'text/plain;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `Draft_Lease_Agreement_${activeDraft.dealId.slice(0, 8)}.txt`;
                    a.click();
                  }}
                  className="btn-brass text-xs px-4 py-2 flex items-center gap-1.5 self-end sm:self-auto cursor-pointer shadow-subtle hover:shadow-card font-bold"
                >
                  <Download className="w-4 h-4" />
                  <span>{t('renter.exportDraftBtn')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RenterDealsPage;
