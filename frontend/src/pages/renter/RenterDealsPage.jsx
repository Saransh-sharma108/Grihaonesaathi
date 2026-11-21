import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { FileCheck2, FileText, Download, ShieldCheck, ExternalLink, X, Building, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-forest flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-emerald" />
            <span>My Rental Deals</span>
          </h1>
          <p className="text-xs text-charcoal-muted mt-1">
            Confirmed rental deals, immutable snapshotted terms, and draft agreement generation
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 bg-softgrey animate-pulse rounded-heritage-lg" />
          ))}
        </div>
      ) : deals.length > 0 ? (
        <div className="space-y-4">
          {deals.map((deal) => (
            <div key={deal.id} className="bg-white p-6 rounded-heritage-xl border border-softgrey-border shadow-card space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-softgrey-border pb-3">
                <div>
                  <span className="text-[11px] font-bold text-emerald uppercase tracking-wider">
                    Deal Reference: GSA-DEAL-{deal.id.slice(0, 8).toUpperCase()}
                  </span>
                  <h3 className="text-lg font-bold text-forest">
                    {deal.propertyTitle} ({deal.propertyCategory})
                  </h3>
                  <p className="text-xs text-charcoal-muted">
                    {deal.location.exactAddress}, {deal.location.locality}, {deal.location.city}, {deal.location.state}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-semantic-success-bg text-semantic-success border border-semantic-success/20">
                    Terms Agreed
                  </span>
                </div>
              </div>

              {/* Snapshot Terms */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-ivory rounded-heritage text-xs">
                <div>
                  <span className="text-charcoal-muted block">Agreed Monthly Rent</span>
                  <span className="text-base font-extrabold text-forest">
                    ₹{deal.agreedRentRupees.toLocaleString('en-IN')} / mo
                  </span>
                </div>
                <div>
                  <span className="text-charcoal-muted block">Security Deposit</span>
                  <span className="text-sm font-bold text-charcoal">
                    ₹{deal.agreedDepositRupees.toLocaleString('en-IN')}
                  </span>
                </div>
                <div>
                  <span className="text-charcoal-muted block">Agreed Move-In Date</span>
                  <span className="text-sm font-bold text-charcoal">{deal.moveInDate}</span>
                </div>
                <div>
                  <span className="text-charcoal-muted block">Landlord Details</span>
                  <span className="text-xs font-bold text-forest">
                    {deal.landlordName} ({deal.landlordEmail})
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-charcoal-muted">Police Verification:</span>
                  <Link
                    to="/renter/verification"
                    className="inline-flex items-center gap-1 text-xs font-bold text-forest hover:underline"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald" />
                    <span>Status: {deal.verificationStatus}</span>
                  </Link>
                </div>

                <button
                  onClick={() => viewAgreementDraft(deal.id)}
                  className="btn-primary text-xs px-4 py-2 flex items-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Draft Lease Agreement</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softgrey-border">
          <Building className="w-12 h-12 text-charcoal-muted mx-auto mb-3" />
          <h2 className="text-base font-bold text-forest">No confirmed deals yet</h2>
          <p className="text-xs text-charcoal-muted mt-1">
            When you and a landlord accept mutual terms, an immutable deal record is created here.
          </p>
          <Link to="/renter/negotiations" className="btn-primary text-xs mt-4 inline-flex">
            Review Active Negotiations
          </Link>
        </div>
      )}

      {/* Draft Agreement Modal */}
      {activeDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-heritage-xl max-w-3xl w-full max-h-[90vh] flex flex-col p-6 shadow-modal border border-softgrey-border relative">
            <button
              onClick={() => setActiveDraft(null)}
              className="absolute top-4 right-4 text-charcoal-muted hover:text-charcoal p-2 rounded-heritage min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-emerald" />
              <h2 className="text-lg font-bold text-forest">Draft Residential Lease Agreement</h2>
            </div>

            {/* State Stamp Duty & Legal Guidance Callout */}
            <div className="p-3 bg-ivory rounded-heritage border border-softgrey-border text-xs text-charcoal space-y-1 mb-3">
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

            {/* Document Content View */}
            <div className="flex-1 overflow-y-auto p-4 bg-softgrey/30 rounded-heritage border border-softgrey-border font-mono text-xs whitespace-pre-wrap leading-relaxed text-charcoal">
              {activeDraft.draftContent}
            </div>

            <div className="pt-4 flex justify-between items-center text-xs text-charcoal-muted">
              <span>{activeDraft.disclaimer}</span>
              <button
                onClick={() => {
                  const blob = new Blob([activeDraft.draftContent], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `Draft_Lease_Agreement_${activeDraft.dealId.slice(0, 8)}.txt`;
                  a.click();
                }}
                className="btn-gold text-xs px-4 py-2 flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Export Draft Text</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RenterDealsPage;

