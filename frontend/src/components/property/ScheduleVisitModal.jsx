import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { X, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import { buildLocalizedPropertyHeadline } from '../../i18n/propertyTranslator';

export function ScheduleVisitModal({ property, isOpen, onClose, onSuccess }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-deep/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-sand relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted hover:text-walnut p-2 rounded-heritage min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2.5 rounded-heritage bg-forest/10 text-forest">
            <Calendar className="w-5 h-5 text-forest" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-lg text-walnut">{t('modals.visitTitle')}</h2>
            <p className="text-xs text-muted truncate max-w-[280px]">{buildLocalizedPropertyHeadline(property, lang)}</p>
          </div>
        </div>

        {error && (
          <div className="p-3 mb-4 rounded-heritage bg-terracotta/10 text-terracotta text-xs flex items-center gap-2 border border-terracotta/25">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="py-8 text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-forest mx-auto" />
            <h3 className="font-serif font-bold text-base text-walnut">{t('modals.confirmVisit')} ✓</h3>
            <p className="text-xs text-muted">{t('property.avgResponse')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-walnut mb-1">{t('modals.visitDate')}</label>
              <input
                type="date"
                required
                value={proposedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setProposedDate(e.target.value)}
                className="input-heritage text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-walnut mb-1">{t('modals.visitTime')}</label>
              <select
                value={proposedTimeSlot}
                onChange={(e) => setProposedTimeSlot(e.target.value)}
                className="input-heritage text-sm cursor-pointer"
              >
                <option value="Morning (10:00 AM - 12:00 PM)">10:00 AM - 12:00 PM</option>
                <option value="Afternoon (1:00 PM - 3:00 PM)">1:00 PM - 3:00 PM</option>
                <option value="Evening (4:00 PM - 6:00 PM)">4:00 PM - 6:00 PM</option>
                <option value="Flexible / Contact to Coordinate">Flexible / Coordinate</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-walnut mb-1">{t('modals.visitNotes')}</label>
              <textarea
                rows={3}
                placeholder={t('modals.visitNotes')}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-heritage text-sm py-2"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary flex-1 text-xs cursor-pointer"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 text-xs cursor-pointer"
              >
                {loading ? t('common.loading') : t('modals.confirmVisit')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ScheduleVisitModal;
