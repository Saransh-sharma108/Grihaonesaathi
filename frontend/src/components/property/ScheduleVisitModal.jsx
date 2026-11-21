import React, { useState } from 'react';
import { api } from '../../services/api';
import { X, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

export function ScheduleVisitModal({ property, isOpen, onClose, onSuccess }) {
  const [proposedDate, setProposedDate] = useState(new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0]);
  const [proposedTimeSlot, setProposedTimeSlot] = useState('Morning (10:00 AM - 12:00 PM)');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen || !property) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.scheduleVisit({
        propertyId: property.id,
        proposedDate,
        proposedTimeSlot,
        notes,
      });

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          if (onSuccess) onSuccess(res.data);
          onClose();
        }, 1500);
      }
    } catch (err) {
      setError(err.message || 'Failed to schedule visit.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-brass/40 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-charcoal-muted hover:text-charcoal p-2 rounded-heritage min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2.5 rounded-heritage bg-burgundy/10 text-burgundy">
            <Calendar className="w-5 h-5 text-brass-text" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-lg text-walnut">Schedule Property Visit</h2>
            <p className="text-xs text-charcoal-muted truncate max-w-[280px]">{property.title}</p>
          </div>
        </div>

        {success ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-olive mx-auto" />
            <h3 className="font-serif font-bold text-lg text-walnut">Visit Confirmed!</h3>
            <p className="text-xs text-charcoal-muted">
              Scheduled for {proposedDate} ({proposedTimeSlot}). Walkthrough notification sent to landlord.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-semantic-danger-bg text-semantic-danger border border-semantic-danger-border rounded-heritage text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Preferred Visit Date *
              </label>
              <input
                type="date"
                required
                min={new Date().toISOString().split('T')[0]}
                value={proposedDate}
                onChange={(e) => setProposedDate(e.target.value)}
                className="input-heritage text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Preferred Time Slot *
              </label>
              <select
                value={proposedTimeSlot}
                onChange={(e) => setProposedTimeSlot(e.target.value)}
                className="input-heritage text-sm"
              >
                <option value="Morning (10:00 AM - 12:00 PM)">Morning (10:00 AM - 12:00 PM)</option>
                <option value="Afternoon (02:00 PM - 04:00 PM)">Afternoon (02:00 PM - 04:00 PM)</option>
                <option value="Evening (05:00 PM - 07:00 PM)">Evening (05:00 PM - 07:00 PM)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">
                Notes for Landlord (Optional)
              </label>
              <textarea
                rows="2"
                placeholder="e.g. Coming with family; interested in verifying water backup."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
                {loading ? 'Confirming...' : 'Confirm Walkthrough'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ScheduleVisitModal;
