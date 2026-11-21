import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Scale, CheckCircle2, XCircle, Clock, ArrowRight, MessageSquare, AlertCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../constants/theme';

export function RenterNegotiationsPage() {
  const { user } = useAuth();
  const [negotiations, setNegotiations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [counterModalOpen, setCounterModalOpen] = useState(false);
  const [activeNeg, setActiveNeg] = useState(null);
  const [counterRent, setCounterRent] = useState('');
  const [counterDeposit, setCounterDeposit] = useState('');
  const [counterMoveIn, setCounterMoveIn] = useState('');
  const [counterNote, setCounterNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadNegotiations = async () => {
    try {
      setLoading(true);
      const res = await api.getUserNegotiations(user?.activeRole || 'RENTER');
      if (res.success && res.data) {
        setNegotiations(res.data);
      }
    } catch (err) {
      console.error('Failed to load negotiations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNegotiations();
  }, []);

  const handleAccept = async (id) => {
    if (!confirm('Are you sure you want to accept these rental terms? This will snapshot the deal and generate a draft lease agreement.')) {
      return;
    }
    try {
      const res = await api.acceptOffer(id);
      if (res.success) {
        alert('Rental terms accepted! Your deal record and draft agreement have been created.');
        loadNegotiations();
      }
    } catch (err) {
      alert(err.message || 'Failed to accept offer.');
    }
  };

  const handleReject = async (id) => {
    if (!confirm('Are you sure you want to decline this proposal?')) return;
    try {
      const res = await api.rejectOffer(id);
      if (res.success) {
        loadNegotiations();
      }
    } catch (err) {
      alert(err.message || 'Failed to decline proposal.');
    }
  };

  const openCounterModal = (neg) => {
    setActiveNeg(neg);
    setCounterRent(neg.proposedRentRupees);
    setCounterDeposit(neg.proposedDepositRupees);
    setCounterMoveIn(neg.proposedMoveIn);
    setCounterNote('');
    setCounterModalOpen(true);
  };

  const submitCounter = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.counterOffer(activeNeg.id, {
        proposedRentRupees: Number(counterRent),
        proposedDepositRupees: Number(counterDeposit),
        proposedMoveIn: counterMoveIn,
        note: counterNote,
      });
      if (res.success) {
        setCounterModalOpen(false);
        loadNegotiations();
      }
    } catch (err) {
      alert(err.message || 'Failed to submit counteroffer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-softstone">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Negotiations Hub</span>
            <span className="text-xs text-brass-text font-semibold">Structured Terms & Counteroffers</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
            <Scale className="w-6 h-6 text-burgundy" />
            <span>Rental Negotiations</span>
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Recorded ledger with immutable counteroffers and legally transparent term tracking
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 bg-white rounded-heritage-lg border border-softstone animate-pulse" />
          ))}
        </div>
      ) : negotiations.length > 0 ? (
        <div className="space-y-6">
          {negotiations.map((neg) => {
            const isMyTurn = neg.activeProposerId !== user?.id && ['PENDING', 'COUNTEROFFER_RECEIVED'].includes(neg.status);

            return (
              <div key={neg.id} className="bg-white p-6 rounded-heritage-xl border border-softstone shadow-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-softstone pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider">
                      Negotiation Ref: {neg.id.slice(0, 8)}
                    </span>
                    <h3 className="font-serif font-bold text-lg text-walnut">
                      <Link to={`/properties/${neg.propertyId}`} className="hover:text-burgundy transition-colors">
                        {neg.propertyTitle}
                      </Link>
                    </h3>
                    <p className="text-xs text-charcoal-muted">{neg.propertyLocation} • Landlord: {neg.landlordName}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        neg.status === 'ACCEPTED'
                          ? 'bg-olive/15 text-olive border border-olive/30'
                          : neg.status === 'REJECTED'
                          ? 'bg-semantic-danger-bg text-semantic-danger border border-semantic-danger/30'
                          : 'badge-brass'
                      }`}
                    >
                      {neg.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Terms Overview */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-ivory rounded-heritage text-xs border border-softstone">
                  <div>
                    <span className="text-charcoal-muted block">Proposed Monthly Rent</span>
                    <span className="text-base font-bold text-burgundy tabular-nums">
                      {formatINR(neg.proposedRentRupees)} / mo
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Security Deposit</span>
                    <span className="text-sm font-semibold text-charcoal tabular-nums">
                      {formatINR(neg.proposedDepositRupees)}
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Target Move-In Date</span>
                    <span className="text-sm font-semibold text-charcoal">{neg.proposedMoveIn}</span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Turn Indicator</span>
                    <span className={`text-xs font-bold ${isMyTurn ? 'text-burgundy font-extrabold' : 'text-charcoal-muted'}`}>
                      {isMyTurn ? '👉 Action Needed from You' : 'Awaiting Other Party'}
                    </span>
                  </div>
                </div>

                {/* History Ledger */}
                {neg.history && neg.history.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-bold text-walnut">Timeline & Proposals:</p>
                    <div className="space-y-1.5 pl-3 border-l-2 border-brass/50">
                      {neg.history.map((h, i) => (
                        <div key={i} className="text-xs text-charcoal-muted">
                          <span className="font-semibold text-charcoal">{h.proposerName}:</span> Proposed {formatINR(h.proposedRentRupees)}/mo on {new Date(h.createdAt).toLocaleDateString()}
                          {h.note && <span className="italic ml-2">"{h.note}"</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Turn Actions */}
                {isMyTurn && (
                  <div className="pt-3 border-t border-softstone flex flex-wrap gap-2.5">
                    <button
                      onClick={() => handleAccept(neg.id)}
                      className="btn-primary text-xs px-4 py-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-brass" />
                      <span>Accept Agreed Terms</span>
                    </button>
                    <button
                      onClick={() => openCounterModal(neg)}
                      className="btn-brass text-xs px-4 py-2"
                    >
                      <Scale className="w-4 h-4" />
                      <span>Make Counteroffer</span>
                    </button>
                    <button
                      onClick={() => handleReject(neg.id)}
                      className="btn-danger text-xs px-4 py-2"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Decline</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softstone space-y-3">
          <Scale className="w-12 h-12 text-brass mx-auto" />
          <h2 className="font-serif text-lg font-bold text-walnut">No active negotiations</h2>
          <p className="text-xs text-charcoal-muted max-w-sm mx-auto">
            When you make an offer on any rental property or receive a landlord proposal, it appears here for recorded tracking.
          </p>
          <Link to="/search" className="btn-primary text-xs inline-flex mt-2">
            Browse Properties
          </Link>
        </div>
      )}

      {/* Counteroffer Modal */}
      {counterModalOpen && activeNeg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-lg rounded-heritage-xl border border-brass/40 shadow-modal p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-softstone pb-3">
              <h3 className="font-serif font-bold text-lg text-walnut">Submit Counteroffer</h3>
              <button
                onClick={() => setCounterModalOpen(false)}
                className="p-1.5 text-charcoal-muted hover:text-charcoal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={submitCounter} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Proposed Monthly Rent (₹/month) *
                </label>
                <input
                  type="number"
                  required
                  value={counterRent}
                  onChange={(e) => setCounterRent(e.target.value)}
                  className="input-heritage text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Security Deposit (₹) *
                </label>
                <input
                  type="number"
                  required
                  value={counterDeposit}
                  onChange={(e) => setCounterDeposit(e.target.value)}
                  className="input-heritage text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Proposed Move-In Date *
                </label>
                <input
                  type="date"
                  required
                  value={counterMoveIn}
                  onChange={(e) => setCounterMoveIn(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Note to Landlord (Optional)
                </label>
                <textarea
                  rows="2"
                  value={counterNote}
                  onChange={(e) => setCounterNote(e.target.value)}
                  placeholder="e.g. Willing to sign for 2 years if rent is ₹22,000"
                  className="input-heritage text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCounterModalOpen(false)}
                  className="btn-secondary text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary text-xs"
                >
                  {submitting ? 'Submitting...' : 'Send Counteroffer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default RenterNegotiationsPage;
