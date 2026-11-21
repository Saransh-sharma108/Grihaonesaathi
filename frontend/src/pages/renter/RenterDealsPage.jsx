import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FileCheck2, FileText, Download, ShieldCheck, ExternalLink, X, Building, CheckCircle2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../constants/theme';

export function RenterDealsPage() {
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
      alert(err.message || 'Failed to generate draft agreement.');
    } finally {
      setLoadingDraft(false);
    }
  };

  // Honest step tracking pipeline
  const dealStages = [
    { id: 'AGREED', label: 'Terms Agreed' },
    { id: 'DRAFT', label: 'Agreement Draft' },
    { id: 'SIGNATURES', label: 'Awaiting Signatures' },
    { id: 'EXECUTED', label: 'Executed' },
    { id: 'ACTIVE', label: 'Active Tenancy' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-softstone">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Rental Deals</span>
            <span className="text-xs text-brass-text font-semibold">Agreed Terms & Legal Drafts</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-olive" />
            <span>Rental Deals & Agreements</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Confirmed rental deals, immutable snapshotted terms, and state-specific draft agreements
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 bg-white rounded-heritage-lg border border-softstone animate-pulse" />
          ))}
        </div>
      ) : deals.length > 0 ? (
        <div className="space-y-6">
          {deals.map((deal) => (
            <div key={deal.id} className="bg-white p-6 rounded-heritage-xl border border-softstone shadow-card space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-softstone pb-4">
                <div>
                  <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">
                    Deal Reference: GSA-DEAL-{deal.id.slice(0, 8).toUpperCase()}
                  </span>
                  <h3 className="font-serif font-bold text-lg text-walnut">
                    {deal.propertyTitle} ({deal.propertyCategory})
                  </h3>
                  <p className="text-xs text-charcoal-muted">
                    {deal.location?.exactAddress}, {deal.location?.locality}, {deal.location?.city}, {deal.location?.state}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="badge-verified font-bold uppercase tracking-wider">
                    Terms Agreed
                  </span>
                </div>
              </div>

              {/* Step Tracker */}
              <div className="py-2">
                <p className="text-[11px] font-bold text-charcoal-muted uppercase tracking-wider mb-2">Deal Progress Stage</p>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {dealStages.map((stage, idx) => {
                    const isCompleted = idx === 0; // Currently 'Terms Agreed' is established
                    const isCurrent = idx === 1; // Draft agreement ready
                    return (
                      <div
                        key={stage.id}
                        className={`p-2.5 rounded-heritage border text-xs text-center flex flex-col items-center justify-center gap-1 ${
                          isCompleted
                            ? 'bg-olive/10 border-olive/30 text-olive font-bold'
                            : isCurrent
                            ? 'bg-burgundy/10 border-burgundy/30 text-burgundy font-bold'
                            : 'bg-ivory/50 border-softstone text-charcoal-muted opacity-60'
                        }`}
                      >
                        <span className="text-[10px]">{idx + 1}.</span>
                        <span>{stage.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Snapshot Terms */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-ivory rounded-heritage text-xs border border-softstone">
                <div>
                  <span className="text-charcoal-muted block">Agreed Monthly Rent</span>
                  <span className="text-base font-bold text-burgundy tabular-nums">
                    {formatINR(deal.agreedRentRupees)} / mo
                  </span>
                </div>
                <div>
                  <span className="text-charcoal-muted block">Security Deposit</span>
                  <span className="text-sm font-semibold text-charcoal tabular-nums">
                    {formatINR(deal.agreedDepositRupees)}
                  </span>
                </div>
                <div>
                  <span className="text-charcoal-muted block">Agreed Move-In Date</span>
                  <span className="text-sm font-semibold text-charcoal">{deal.moveInDate}</span>
                </div>
                <div>
                  <span className="text-charcoal-muted block">Landlord Contact</span>
                  <span className="text-xs font-semibold text-walnut">
                    {deal.landlordName}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-charcoal-muted">Police Verification:</span>
                  <Link
                    to="/renter/verification"
                    className="inline-flex items-center gap-1 text-xs font-bold text-burgundy hover:underline"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-olive" />
                    <span>Status: {deal.verificationStatus}</span>
                  </Link>
                </div>

                <button
                  onClick={() => viewAgreementDraft(deal.id)}
                  disabled={loadingDraft}
                  className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4 text-brass" />
                  <span>{loadingDraft ? 'Generating Draft...' : 'View Draft Lease Agreement'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softstone space-y-3">
          <Building className="w-12 h-12 text-brass mx-auto" />
          <h2 className="font-serif text-lg font-bold text-walnut">No confirmed deals yet</h2>
          <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
            When you and a landlord accept mutual terms in Negotiations, an immutable deal record and draft lease agreement are generated here.
          </p>
          <Link to="/renter/negotiations" className="btn-primary text-xs inline-flex mt-2">
            Review Active Negotiations
          </Link>
        </div>
      )}

      {/* Draft Agreement Modal with Watermark */}
      {activeDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-heritage-xl max-w-3xl w-full max-h-[90vh] flex flex-col p-6 shadow-modal border border-brass/50 relative">
            <button
              onClick={() => setActiveDraft(null)}
              className="absolute top-4 right-4 text-charcoal-muted hover:text-charcoal p-2 rounded-heritage min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-burgundy" />
              <h2 className="font-serif text-lg font-bold text-walnut">Draft Residential Lease Agreement</h2>
            </div>

            {/* State Stamp Duty & Legal Guidance Callout */}
            <div className="p-3 bg-ivory rounded-heritage border border-softstone text-xs text-charcoal space-y-1 mb-3">
              <p>
                <strong>State Jurisdiction:</strong> {activeDraft.state}
              </p>
              <p>
                <strong>Stamp Duty Guidance:</strong> {activeDraft.stampDutyGuidance}
              </p>
              <p className="text-charcoal-muted">
                {activeDraft.registrationGuidance}
              </p>
            </div>

            {/* Document Content View with Watermark */}
            <div className="relative flex-1 overflow-y-auto p-4 bg-ivory/40 rounded-heritage border border-softstone font-mono text-xs whitespace-pre-wrap leading-relaxed text-charcoal">
              {/* Draft Watermark */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 rotate-[-25deg]">
                <span className="font-serif text-6xl font-bold uppercase text-walnut">LEGAL DRAFT</span>
              </div>
              <div className="relative z-10">
                {activeDraft.draftContent}
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-charcoal-muted">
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
                className="btn-brass text-xs px-4 py-2 flex items-center gap-1.5 self-end sm:self-auto"
              >
                <Download className="w-4 h-4" />
                <span>Export Draft (.txt)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RenterDealsPage;
