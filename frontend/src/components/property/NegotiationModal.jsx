import React, { useState } from 'react';
import { api } from '../../services/api';
import { X, Scale, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatINR } from '../../constants/theme';

export function NegotiationModal({ property, isOpen, onClose, onSuccess }) {
  const [proposedRent, setProposedRent] = useState(property?.monthlyRentRupees || 20000);
  const [proposedDeposit, setProposedDeposit] = useState(property?.securityDepositRupees || 40000);
  const [proposedMoveIn, setProposedMoveIn] = useState(new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen || !property) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.createOffer({
        propertyId: property.id,
        proposedRentRupees: Number(proposedRent),
        proposedDepositRupees: Number(proposedDeposit),
        proposedMoveIn,
        note: note || undefined,
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          if (onSuccess) onSuccess(res.data);
          onClose();
        }, 1500);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit offer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-heritage-xl max-w-lg w-full p-6 shadow-modal border border-brass/40 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-charcoal-muted hover:text-charcoal p-2 rounded-heritage min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-heritage bg-burgundy/10 text-burgundy">
            <Scale className="w-5 h-5 text-brass-text" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-lg text-walnut">Propose Rental Terms</h2>
            <p className="text-xs text-charcoal-muted">Recorded Negotiation Hub</p>
          </div>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-olive mx-auto" />
            <h3 className="font-serif font-bold text-lg text-walnut">Offer Submitted!</h3>
            <p className="text-sm text-charcoal-muted">
              Your proposal of {formatINR(Number(proposedRent))}/mo was forwarded to the landlord.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 bg-ivory rounded-heritage text-xs text-charcoal-muted border border-softstone">
              Listed Rent: <strong className="text-burgundy font-bold tabular-nums">{formatINR(property.monthlyRentRupees)} / mo</strong>
              <span className="mx-2">•</span>
              Listed Deposit: <strong className="text-charcoal font-bold tabular-nums">{formatINR(property.securityDepositRupees)}</strong>
            </div>

            {error && (
              <div className="p-3 bg-semantic-danger-bg text-semantic-danger border border-semantic-danger-border rounded-heritage text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Your Proposed Monthly Rent (₹) *
              </label>
              <input
                type="number"
                min="1000"
                step="500"
                required
                value={proposedRent}
                onChange={(e) => setProposedRent(e.target.value)}
                className="input-heritage text-sm font-bold text-burgundy tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Proposed Security Deposit (₹) *
              </label>
              <input
                type="number"
                min="0"
                step="1000"
                required
                value={proposedDeposit}
                onChange={(e) => setProposedDeposit(e.target.value)}
                className="input-heritage text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Preferred Move-In Date *
              </label>
              <input
                type="date"
                required
                value={proposedMoveIn}
                onChange={(e) => setProposedMoveIn(e.target.value)}
                className="input-heritage text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Note / Custom Request to Landlord
              </label>
              <textarea
                rows="2"
                placeholder="e.g. Planning a 2-year lease with small family. Open to minor adjustments."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="input-heritage text-xs"
              />
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 text-xs"
              >
                {loading ? 'Submitting...' : 'Submit Proposal'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default NegotiationModal;
