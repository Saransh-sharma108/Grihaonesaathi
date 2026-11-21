import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Scale, CheckCircle2, XCircle, Clock, ArrowRight, MessageSquare, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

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
      const res = await api.getUserNegotiations('RENTER');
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-forest flex items-center gap-2">
            <Scale className="w-6 h-6 text-emerald" />
            <span>Rental Negotiations Hub</span>
          </h1>
          <p className="text-xs text-charcoal-muted mt-1">
            Recorded offer ledger with immutable counteroffers and legally honest term tracking
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 bg-softgrey animate-pulse rounded-heritage-lg" />
          ))}
        </div>
      ) : negotiations.length > 0 ? (
        <div className="space-y-4">
          {negotiations.map((neg) => {
            const isMyTurn = neg.activeProposerId !== user?.id && ['PENDING', 'COUNTEROFFER_RECEIVED'].includes(neg.status);

            return (
              <div key={neg.id} className="bg-white p-6 rounded-heritage-xl border border-softgrey-border shadow-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-softgrey-border pb-3">
                  <div>
                    <span className="text-[11px] font-bold text-emerald uppercase tracking-wider">
                      Negotiation ID: {neg.id.slice(0, 8)}
                    </span>
                    <h3 className="text-lg font-bold text-forest">
                      <Link to={`/properties/${neg.propertyId}`} className="hover:underline">
                        {neg.propertyTitle}
                      </Link>
                    </h3>
                    <p className="text-xs text-charcoal-muted">{neg.propertyLocation} • Landlord: {neg.landlordName}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        neg.status === 'ACCEPTED'
                          ? 'bg-semantic-success-bg text-semantic-success border border-semantic-success/20'
                          : neg.status === 'REJECTED'
                          ? 'bg-semantic-danger-bg text-semantic-danger border border-semantic-danger/20'
                          : 'bg-gold/15 text-forest border border-gold/40'
                      }`}
                    >
                      {neg.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {/* Terms Overview */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-ivory rounded-heritage text-xs">
                  <div>
                    <span className="text-charcoal-muted block">Current Proposed Rent</span>
                    <span className="text-base font-extrabold text-forest">
                      ₹{neg.proposedRentRupees.toLocaleString('en-IN')} / mo
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Proposed Deposit</span>
                    <span className="text-sm font-bold text-charcoal">
                      ₹{neg.proposedDepositRupees.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Target Move-In</span>
                    <span className="text-sm font-bold text-charcoal">{neg.proposedMoveIn}</span>
                  </div>
                  <div>
                    <span className="text-charcoal-muted block">Response Turn</span>
                    <span className="text-xs font-bold text-forest">
                      {isMyTurn ? '👉 Your Turn to Respond' : 'Awaiting Landlord Response'}
                    </span>
                  </div>
                </div>

                {/* History Ledger */}
                {neg.history && neg.history.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <p className="text-xs font-bold text-forest">Proposal History Ledger:</p>
                    <div className="space-y-1.5 pl-3 border-l-2 border-emerald/30">
                      {neg.history.map((h, i) => (
                        <div key={i} className="text-xs text-charcoal-muted">
                          <span className="font-semibold text-charcoal">{h.proposerName}:</span> Proposed ₹{h.proposedRentRupees.toLocaleString('en-IN')}/mo on {new Date(h.createdAt).toLocaleDateString()}
                          {h.note && <span className="italic ml-2">"{h.note}"</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Turn Actions */}
                {isMyTurn && (
                  <div className="pt-3 border-t border-softgrey-border flex flex-wrap gap-2.5">
                    <button
                      onClick={() => handleAccept(neg.id)}
                      className="btn-gold text-xs px-4 py-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Accept Agreed Terms</span>
                    </button>
                    <button
                      onClick={() => openCounterModal(neg)}
                      className="btn-primary text-xs px-4 py-2"
                    >
                      <Scale className="w-4 h-4" />
                      <span>Send Counteroffer</span>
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
        <div className="p-12 text-center bg-white rounded-heritage-lg border border-softgrey-border">
          <Scale className="w-12 h-12 text-charcoal-muted mx-auto mb-3" />
          <h2 className="text-base font-bold text-forest">No active negotiations</h2>
          <p className="text-xs text-charcoal-muted mt-1">
            When you make an offer on any listing, it will be tracked here.
          </p>
          <Link to="/search" className="btn-primary text-xs mt-4 inline-flex">
            Discover Homes & Make an Offer
          </Link>
        </div>
      )}

      {/* Counteroffer Modal */}
      {counterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-softgrey-border space-y-4">
            <h2 className="text-lg font-bold text-forest">Send Counteroffer</h2>
            <form onSubmit={submitCounter} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Proposed Rent (₹/mo) *</label>
                <input
                  type="number"
                  step="500"
                  required
                  value={counterRent}
                  onChange={(e) => setCounterRent(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Proposed Deposit (₹) *</label>
                <input
                  type="number"
                  step="1000"
                  required
                  value={counterDeposit}
                  onChange={(e) => setCounterDeposit(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Move-In Date *</label>
                <input
                  type="date"
                  required
                  value={counterMoveIn}
                  onChange={(e) => setCounterMoveIn(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Note (Optional)</label>
                <textarea
                  rows="2"
                  value={counterNote}
                  onChange={(e) => setCounterNote(e.target.value)}
                  className="input-heritage text-xs"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCounterModalOpen(false)}
                  className="btn-secondary flex-1 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex-1 text-xs"
                >
                  {submitting ? 'Submitting...' : 'Submit Counter'}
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

