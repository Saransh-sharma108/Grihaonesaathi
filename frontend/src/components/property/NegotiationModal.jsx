import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { X, Scale, CheckCircle2, AlertCircle } from 'lucide-react';
import { formatINR } from '../../constants/theme';
import { buildLocalizedPropertyHeadline } from '../../i18n/propertyTranslator';

export function NegotiationModal({ property, isOpen, onClose, onSuccess }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-deep/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-heritage-xl max-w-lg w-full p-6 shadow-modal border border-sand relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted hover:text-walnut p-2 rounded-heritage min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-heritage bg-forest/10 text-forest">
            <Scale className="w-5 h-5 text-forest" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-lg text-walnut">{t('modals.negotiationTitle')}</h2>
            <p className="text-xs text-muted truncate max-w-[320px]">{buildLocalizedPropertyHeadline(property, lang)}</p>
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
            <h3 className="font-serif font-bold text-base text-walnut">{t('modals.submitOffer')} ✓</h3>
            <p className="text-xs text-muted">{t('modals.offerMessage')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3.5 rounded-heritage bg-ivory border border-sand text-xs flex justify-between items-center">
              <span className="text-muted">{t('property.monthlyRent')}:</span>
              <span className="font-sans font-bold text-sm text-forest tabular-nums">
                {formatINR(property.monthlyRentRupees)} {t('property.perMonth')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-walnut mb-1">{t('modals.proposedRent')}</label>
                <input
                  type="number"
                  required
                  min="1000"
                  step="500"
                  value={proposedRent}
                  onChange={(e) => setProposedRent(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-walnut mb-1">{t('modals.proposedDeposit')}</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1000"
                  value={proposedDeposit}
                  onChange={(e) => setProposedDeposit(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-walnut mb-1">{t('modals.moveInDate')}</label>
              <input
                type="date"
                required
                value={proposedMoveIn}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setProposedMoveIn(e.target.value)}
                className="input-heritage text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-walnut mb-1">{t('modals.offerMessage')}</label>
              <textarea
                rows={3}
                placeholder={t('modals.offerMessage')}
                value={note}
                onChange={(e) => setNote(e.target.value)}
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
                {loading ? t('common.loading') : t('modals.submitOffer')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default NegotiationModal;
